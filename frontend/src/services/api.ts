import axios, { AxiosInstance } from 'axios'
import toast from 'react-hot-toast'

// Types matching backend schemas with small UI-friendly mapping
export interface Forecast {
  ward: string
  department: string
  ts: string
  demand: number
}

export interface Schedule {
  version: string
  ward: string
  department: string
  shift_start: string
  shift_end: string
  nurses: number
  doctors: number
}

export interface Advisory {
  ward: string
  ts: string
  language: string
  content: string
  evidence?: string[]
}

export interface ObservedDemand {
  ward: string
  department: string
  ts: string
  count: number
}

export interface RiskBreakdown {
  ward: string
  aqi_factor: number
  weather_factor: number
  event_factor: number
  predicted_demand: number
  risk_level: 'low' | 'medium' | 'high'
}

export interface PipelineRun {
  version: string
  observations_written: number
  forecasts_written: number
  schedules_written: number
  advisories_written: number
  start: string
  end: string
}

export interface Event {
  id: number
  name: string
  ward: string
  start: string
  end: string
  intensity: number
}

export interface AgentObjective {
  objective: string
  max_steps?: number
}

export interface AgentStatus {
  name: string
  status: 'active' | 'idle' | 'error' | 'monitoring'
  lastAction: string
  confidence: number
  uptime?: number
}

class ApiService {
  private api: AxiosInstance

  constructor() {
    this.api = axios.create({
      baseURL: '/api', // Vite proxy to FastAPI
      timeout: 30000,
      headers: { 'Content-Type': 'application/json' },
    })

    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        const message = error.response?.data?.detail || error.message || 'API Error'
        toast.error(`API Error: ${message}`)
        return Promise.reject(error)
      }
    )
  }

  // Health
  async health(): Promise<{ status: string }> {
    const r = await this.api.get('/health')
    return r.data
  }

  // Pipelines
  async runPipeline(params: {
    obs_back_hours?: number
    forecast_horizon_hours?: number
    schedule_days?: number
    languages?: string[]
    version?: string
  }): Promise<PipelineRun> {
    const r = await this.api.post('/pipeline/run', null, { params })
    return r.data
  }

  async runGraphPipeline(params: {
    obs_back_hours?: number
    forecast_horizon_hours?: number
    schedule_days?: number
    languages?: string[]
    version?: string
  }): Promise<PipelineRun> {
    const r = await this.api.post('/graph/run', null, { params })
    return r.data
  }

  // Agent
  async runAgent(objective: AgentObjective): Promise<{ result: string; raw: any }>{
    const r = await this.api.post('/agent/run', objective)
    const data = r.data
    // Compose a human-friendly result for UI while returning raw too
    if (data?.error) {
      return { result: `Error: ${data.error}`, raw: data }
    }
    if (data?.summary) {
      return { result: data.summary, raw: data }
    }
    if (Array.isArray(data?.history)) {
      const steps = data.history.map((h: any) => `${h.tool}: ${h.ok ? 'ok' : 'fail'}`).join(' | ')
      return { result: `Steps → ${steps}`, raw: data }
    }
    return { result: 'Command completed.', raw: data }
  }

  // Data retrieval
  async getForecasts(filters: { ward?: string; department?: string; start?: string; end?: string } = {}): Promise<Forecast[]> {
    const r = await this.api.get('/forecasts', { params: filters })
    return r.data
  }

  async getSchedules(filters: { version?: string; ward?: string; department?: string; start?: string; end?: string } = {}): Promise<Schedule[]> {
    const r = await this.api.get('/schedules', { params: filters })
    return r.data
  }

  async getAdvisories(filters: { ward?: string; language?: string; start?: string; end?: string } = {}): Promise<Advisory[]> {
    const r = await this.api.get('/advisories', { params: filters })
    // Normalize evidence to string[]
    return (r.data as any[]).map(a => ({
      ...a,
      evidence: Array.isArray(a.evidence)
        ? a.evidence
        : (typeof a.evidence === 'string' ? a.evidence.split('|').map((s: string) => s.trim()).filter(Boolean) : []),
    }))
  }

  async getObserved(filters: { ward?: string; department?: string; start?: string; end?: string } = {}): Promise<ObservedDemand[]> {
    const r = await this.api.get('/observed', { params: filters })
    return r.data
  }

  async getRiskBreakdown(filters: { start?: string; end?: string } = {}): Promise<RiskBreakdown[]> {
    const r = await this.api.get('/analysis/risk', { params: filters })
    const mapped: RiskBreakdown[] = (r.data as any[]).map(rb => {
      const aqi = Number(rb.aqi_component || 0)
      const rain = Number(rb.rain_component || 0)
      const demand = Number(rb.demand_component || 0)
      const total = Number(rb.risk_total || aqi + rain + demand)
      const risk_level: 'low' | 'medium' | 'high' = total > 1.4 ? 'high' : total > 1.1 ? 'medium' : 'low'
      return {
        ward: rb.ward,
        aqi_factor: aqi,
        weather_factor: rain,
        event_factor: demand,
        predicted_demand: Math.round(total * 100),
        risk_level,
      }
    })
    return mapped
  }

  // Events
  async uploadEvents(content: string): Promise<{ events_written: number }>{
    const r = await this.api.post('/events/upload', { content })
    return r.data
  }
  async getEvents(ward?: string): Promise<Event[]>{
    const r = await this.api.get('/events', { params: { ward } })
    return r.data
  }
  async clearEvents(ward?: string): Promise<{ events_deleted: number }>{
    const r = await this.api.post('/events/clear', null, { params: { ward } })
    return r.data
  }

  // Synthetic
  async seedSynthetic(days_back = 7): Promise<{ observed_written: number }>{
    const r = await this.api.post('/synthetic/seed', null, { params: { days_back } })
    return r.data
  }

  // Agent status (simulated for UI embellishment)
  async getAgentStatus(): Promise<AgentStatus[]> {
    return [
      { name: 'Data Intake', status: 'active', lastAction: 'Fetched SAFAR AQI, IMD nowcasts', confidence: 95, uptime: 23.5 },
      { name: 'Forecasting', status: 'active', lastAction: 'Generated 72h demand forecast', confidence: 88, uptime: 23.5 },
      { name: 'Operations', status: 'active', lastAction: 'Optimized staff schedules', confidence: 92, uptime: 23.5 },
      { name: 'Guidance', status: 'active', lastAction: 'Created multilingual advisories', confidence: 94, uptime: 23.4 },
      { name: 'Safety', status: 'monitoring', lastAction: 'Toxicity checks passed', confidence: 99, uptime: 23.5 },
    ]
  }
}

export const apiService = new ApiService()
export default apiService