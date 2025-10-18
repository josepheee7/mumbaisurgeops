from __future__ import annotations
import json
from dataclasses import dataclass
from typing import Any, Dict, List, Optional, Tuple
from datetime import datetime, timedelta

from sqlalchemy.orm import Session

from .llm import OllamaClient
from .ingestion import DataIngestionAgent
from .forecasting import ForecastAgent
from .optimization import OpsOptimizer
from .advisory import AdvisoryAgent
from .events import load_events_text, clear_events
from .graph import AgentGraph


CLASSIFIER_PROMPT = (
    "You are the Mumbai SurgeOps Classifier. Analyze the objective and choose the best execution strategy.\n"
    "STRATEGIES:\n"
    "- 'full_pipeline': Complete end-to-end workflow (ingest → forecast → schedule + advisory)\n"
    "- 'data_only': Just data ingestion and forecasting\n"
    "- 'events_scenario': Load events then run full pipeline\n"
    "- 'manual_steps': Step-by-step tool execution for complex objectives\n"
    "OUTPUT: {\"strategy\": \"<name>\", \"reasoning\": \"<why>\"}\n"
)

SUPERVISOR_PROMPT = (
    "You are the Mumbai SurgeOps Supervisor. Coordinate multiple agents for complex hospital surge management.\n"
    "AVAILABLE_AGENTS:\n"
    "- data_agent: Handles ingestion and forecasting\n"
    "- ops_agent: Manages scheduling and optimization\n"
    "- advisory_agent: Creates multilingual advisories\n"
    "- events_agent: Manages Mumbai festival/event data\n"
    "COORDINATION_MODES:\n"
    "- 'parallel': Run multiple agents simultaneously\n"
    "- 'sequential': Run agents in dependency order\n"
    "- 'conditional': Run agents based on data conditions\n"
    "OUTPUT: {\"mode\": \"<coordination_mode>\", \"agents\": [\"<agent_list>\"], \"plan\": \"<execution_plan>\"}\n"
)

SYSTEM_PROMPT = (
    "You are the Mumbai SurgeOps Orchestrator. Your goal is to run the right tools to meet the objective.\n"
    "ALLOWED_TOOLS (choose ONE per step):\n"
    "- ingest: {\"obs_back_hours\": int}\n"
    "- forecast: {\"horizon_hours\": int}\n"
    "- schedule: {\"schedule_days\": int, \"version\": str?}\n"
    "- advisory: {\"languages\": [str]}\n"
    "- graph_run: {\"obs_back_hours\": int, \"forecast_horizon_hours\": int, \"schedule_days\": int, \"languages\": [str]?}\n"
    "- events_load: {\"csv\": str}  # CSV with header: name,start,end,intensity,wards\n"
    "- events_clear: {\"ward\": str?}\n"
    "OUTPUT FORMAT: Strict JSON only, no prose. EITHER\n"
    "{\"tool\": <name>, \"args\": {..}}\n"
    "OR\n"
    "{\"done\": true, \"summary\": <short_result>}\n"
)


@dataclass
class StepResult:
    tool: str
    ok: bool
    info: Dict[str, Any]


class LlamaOrchestrator:
    """Enhanced agentic orchestrator with supervisor/classifier patterns using local Llama via Ollama."""
    
    def __init__(self, db: Session, model: Optional[str] = None, host: Optional[str] = None):
        self.db = db
        self.llm = OllamaClient(host=host, model=model)
        self.ingestor = DataIngestionAgent(db)
        self.forecaster = ForecastAgent(db)
        self.optimizer = OpsOptimizer(db)
        self.advisor = AdvisoryAgent(db)
        self.graph = AgentGraph(db)
        self.conversation_history = []

    async def _call_tool(self, tool: str, args: Dict[str, Any]) -> StepResult:
        try:
            if tool == "ingest":
                obs_back_hours = int(max(1, min(24, args.get("obs_back_hours", 6))))
                now = datetime.utcnow().replace(minute=0, second=0, microsecond=0)
                c = await self.ingestor.write_observations(start=now - timedelta(hours=obs_back_hours), end=now)
                return StepResult(tool, True, {"observations_written": c})
            if tool == "forecast":
                horizon = int(max(1, min(168, args.get("horizon_hours", 72))))
                now = datetime.utcnow().replace(minute=0, second=0, microsecond=0)
                c = self.forecaster.generate(start=now + timedelta(hours=1), horizon_hours=horizon)
                return StepResult(tool, True, {"forecasts_written": c})
            if tool == "schedule":
                days = int(max(1, min(7, args.get("schedule_days", 2))))
                version = args.get("version") or datetime.utcnow().strftime("v%Y%m%d%H%M")
                now = datetime.utcnow().replace(minute=0, second=0, microsecond=0)
                c = self.optimizer.build(version=version, start=now, end=now + timedelta(days=days))
                return StepResult(tool, True, {"schedules_written": c, "version": version})
            if tool == "advisory":
                langs = args.get("languages") or ["en"]
                now = datetime.utcnow().replace(minute=0, second=0, microsecond=0)
                c = await self.advisor.generate(start=now, end=now + timedelta(days=2), languages=langs)
                return StepResult(tool, True, {"advisories_written": c})
            if tool == "graph_run":
                obs_back_hours = int(max(1, min(24, args.get("obs_back_hours", 6))))
                forecast_horizon_hours = int(max(1, min(168, args.get("forecast_horizon_hours", 72))))
                schedule_days = int(max(1, min(7, args.get("schedule_days", 2))))
                languages = args.get("languages") or ["en"]
                now = datetime.utcnow().replace(minute=0, second=0, microsecond=0)
                obs, fc, sch, adv = await self.graph.run(
                    now=now,
                    obs_back_hours=obs_back_hours,
                    forecast_horizon_hours=forecast_horizon_hours,
                    schedule_days=schedule_days,
                    languages=languages,
                )
                return StepResult(tool, True, {
                    "observations_written": obs,
                    "forecasts_written": fc,
                    "schedules_written": sch,
                    "advisories_written": adv,
                })
            if tool == "events_load":
                csv_text = str(args.get("csv", ""))
                c = load_events_text(self.db, csv_text)
                return StepResult(tool, True, {"events_written": c})
            if tool == "events_clear":
                ward = args.get("ward")
                c = clear_events(self.db, ward=ward)
                return StepResult(tool, True, {"events_deleted": c})
        except Exception as e:
            return StepResult(tool, False, {"error": str(e)})
        return StepResult(tool, False, {"error": "unknown_tool"})

    def _build_prompt(self, objective: str, history: List[StepResult]) -> str:
        hist = []
        for i, h in enumerate(history, 1):
            hist.append({"step": i, "tool": h.tool, "ok": h.ok, "info": h.info})
        return (
            SYSTEM_PROMPT
            + "\nOBJECTIVE:\n" + objective
            + "\nHISTORY:\n" + json.dumps(hist, ensure_ascii=False)
            + "\nNEXT_ACTION_JSON_ONLY:\n"
        )

    async def _classify_objective(self, objective: str) -> Dict[str, Any]:
        """Classify the objective to determine execution strategy."""
        prompt = CLASSIFIER_PROMPT + f"\nOBJECTIVE: {objective}\nCLASSIFICATION_JSON:"
        resp = await self.llm.generate(prompt, max_tokens=200, temperature=0.1)
        if not resp:
            return {"strategy": "manual_steps", "reasoning": "classifier_failed"}
        
        try:
            return json.loads(resp)
        except Exception:
            # Extract JSON if possible
            start = resp.find("{")
            end = resp.rfind("}")
            if start != -1 and end != -1:
                try:
                    return json.loads(resp[start:end+1])
                except Exception:
                    pass
            return {"strategy": "manual_steps", "reasoning": "classification_parse_failed"}

    async def _supervise_execution(self, objective: str, strategy: str) -> Dict[str, Any]:
        """Supervise multi-agent execution based on strategy."""
        if strategy == "full_pipeline":
            # Run complete pipeline via graph
            now = datetime.utcnow().replace(minute=0, second=0, microsecond=0)
            obs, fc, sch, adv = await self.graph.run(
                now=now,
                obs_back_hours=6,
                forecast_horizon_hours=72,
                schedule_days=2,
                languages=["en", "hi", "mr"]
            )
            return {
                "strategy": strategy,
                "summary": f"Full pipeline completed: {obs} observations, {fc} forecasts, {sch} schedules, {adv} advisories",
                "results": {
                    "observations_written": obs,
                    "forecasts_written": fc,
                    "schedules_written": sch,
                    "advisories_written": adv
                }
            }
        
        elif strategy == "events_scenario":
            # Load sample Mumbai events then run pipeline
            sample_events = """name,start,end,intensity,wards
Ganesh Chaturthi,2024-09-07T06:00:00,2024-09-17T22:00:00,0.8,Ward-A|Ward-B
Navratri Festival,2024-10-03T18:00:00,2024-10-12T23:00:00,0.7,Ward-B|Ward-C
Diwali Celebrations,2024-11-01T18:00:00,2024-11-05T02:00:00,0.9,Ward-A|Ward-B|Ward-C"""
            
            events_count = load_events_text(self.db, sample_events)
            
            # Run pipeline with events loaded
            now = datetime.utcnow().replace(minute=0, second=0, microsecond=0)
            obs, fc, sch, adv = await self.graph.run(
                now=now,
                obs_back_hours=6,
                forecast_horizon_hours=72,
                schedule_days=3,
                languages=["en", "hi", "mr"]
            )
            
            return {
                "strategy": strategy,
                "summary": f"Events scenario: {events_count} events loaded, pipeline completed with {obs} observations, {fc} forecasts, {sch} schedules, {adv} advisories",
                "results": {
                    "events_loaded": events_count,
                    "observations_written": obs,
                    "forecasts_written": fc,
                    "schedules_written": sch,
                    "advisories_written": adv
                }
            }
        
        elif strategy == "data_only":
            # Just ingestion and forecasting
            now = datetime.utcnow().replace(minute=0, second=0, microsecond=0)
            obs = await self.ingestor.write_observations(
                start=now - timedelta(hours=6), 
                end=now
            )
            fc = self.forecaster.generate(
                start=now + timedelta(hours=1), 
                horizon_hours=72
            )
            
            return {
                "strategy": strategy,
                "summary": f"Data pipeline completed: {obs} observations, {fc} forecasts",
                "results": {
                    "observations_written": obs,
                    "forecasts_written": fc
                }
            }
        
        else:
            # Fall back to manual step execution
            return await self._run_manual_steps(objective)

    async def _run_manual_steps(self, objective: str, max_steps: int = 6) -> Dict[str, Any]:
        """Run manual step-by-step execution for complex objectives."""
        history: List[StepResult] = []
        for _ in range(max_steps):
            prompt = self._build_prompt(objective, history)
            resp = await self.llm.generate(prompt, max_tokens=300, temperature=0.1)
            if not resp:
                return {"error": "llm_no_response", "history": [h.__dict__ for h in history]}
            
            # Try parse JSON
            try:
                action = json.loads(resp)
            except Exception:
                # Try to extract JSON blob
                start = resp.find("{")
                end = resp.rfind("}")
                if start != -1 and end != -1 and end > start:
                    try:
                        action = json.loads(resp[start:end+1])
                    except Exception:
                        return {"error": "llm_invalid_json", "raw": resp, "history": [h.__dict__ for h in history]}
                else:
                    return {"error": "llm_invalid_output", "raw": resp, "history": [h.__dict__ for h in history]}
            
            if action.get("done"):
                summary = action.get("summary", "")
                return {"summary": summary, "history": [h.__dict__ for h in history]}
            
            tool = action.get("tool")
            args = action.get("args") or {}
            step = await self._call_tool(tool, args)
            history.append(step)
        
        return {"summary": "max_steps_reached", "history": [h.__dict__ for h in history]}

    async def run(self, objective: str, max_steps: int = 6) -> Dict[str, Any]:
        """Enhanced run method with classifier and supervisor patterns."""
        if not (self.llm.host and self.llm.model):
            return {"error": "ollama_not_configured"}
        
        # Add to conversation history
        self.conversation_history.append({
            "timestamp": datetime.utcnow().isoformat(),
            "objective": objective,
            "type": "user_request"
        })
        
        # Step 1: Classify the objective
        classification = await self._classify_objective(objective)
        strategy = classification.get("strategy", "manual_steps")
        
        # Step 2: Supervise execution based on strategy
        if strategy in ["full_pipeline", "events_scenario", "data_only"]:
            result = await self._supervise_execution(objective, strategy)
        else:
            result = await self._run_manual_steps(objective, max_steps)
        
        # Add result to conversation history
        self.conversation_history.append({
            "timestamp": datetime.utcnow().isoformat(),
            "result": result,
            "strategy": strategy,
            "type": "system_response"
        })
        
        # Add classification and conversation context to result
        result["classification"] = classification
        result["conversation_id"] = len(self.conversation_history)
        
        return result
