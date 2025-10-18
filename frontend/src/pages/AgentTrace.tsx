import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useMutation } from 'react-query'
import {
  CpuChipIcon,
  PlayIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  EyeIcon,
  ArrowPathIcon,
  SparklesIcon,
  BoltIcon,
  ChartBarIcon,
  DocumentTextIcon,
  CalendarIcon,
  Cog6ToothIcon
} from '@heroicons/react/24/outline'
import { apiService } from '../services/api'
import LoadingSpinner from '../components/LoadingSpinner'
import toast from 'react-hot-toast'

interface TraceStep {
  step: number
  tool: string
  ok: boolean
  info: any
  timestamp?: string
}

interface AgentResult {
  summary?: string
  classification?: {
    strategy: string
    reasoning: string
  }
  results?: any
  history?: TraceStep[]
  conversation_id?: number
  error?: string
}

const AgentTrace: React.FC = () => {
  const [objective, setObjective] = useState('')
  const [result, setResult] = useState<AgentResult | null>(null)
  const [selectedStep, setSelectedStep] = useState<number | null>(null)

  // Predefined objectives for quick testing
  const quickObjectives = [
    {
      title: "Full Mumbai Pipeline",
      objective: "Run complete hospital surge analysis for Mumbai including data ingestion, forecasting, scheduling, and multilingual advisories",
      icon: ChartBarIcon,
      color: "bg-blue-600"
    },
    {
      title: "Festival Scenario",
      objective: "Load Mumbai festival events and analyze their impact on hospital surge patterns",
      icon: CalendarIcon,
      color: "bg-purple-600"
    },
    {
      title: "Emergency Response",
      objective: "Generate immediate surge forecasts and staff schedules for next 24 hours",
      icon: BoltIcon,
      color: "bg-red-600"
    },
    {
      title: "Data Analysis Only",
      objective: "Ingest latest observations and generate 72-hour demand forecasts",
      icon: DocumentTextIcon,
      color: "bg-green-600"
    }
  ]

  const runAgentMutation = useMutation(
    (obj: string) => apiService.runAgent({ objective: obj, max_steps: 8 }),
    {
      onSuccess: (data) => {
        // Transform the API response to match our AgentResult interface
        const result: AgentResult = {
          summary: data.result,
          history: data.raw?.history || [],
          classification: data.raw?.classification,
          results: data.raw?.results,
          conversation_id: data.raw?.conversation_id,
          error: data.raw?.error
        }
        setResult(result)
        
        if (result.error) {
          toast.error(`Agent execution failed: ${result.error}`)
        } else {
          toast.success('Agent execution completed successfully')
        }
      },
      onError: (error: any) => {
        toast.error(`Agent failed: ${error.message}`)
        setResult({ error: error.message })
      }
    }
  )

  const getToolIcon = (tool: string) => {
    switch (tool) {
      case 'ingest': return DocumentTextIcon
      case 'forecast': return ChartBarIcon
      case 'schedule': return Cog6ToothIcon
      case 'advisory': return SparklesIcon
      case 'graph_run': return BoltIcon
      case 'events_load': return CalendarIcon
      case 'events_clear': return XCircleIcon
      default: return CpuChipIcon
    }
  }

  const getToolColor = (tool: string, ok: boolean) => {
    if (!ok) return 'text-red-400 bg-red-100/10'
    
    switch (tool) {
      case 'ingest': return 'text-blue-400 bg-blue-100/10'
      case 'forecast': return 'text-green-400 bg-green-100/10'
      case 'schedule': return 'text-purple-400 bg-purple-100/10'
      case 'advisory': return 'text-yellow-400 bg-yellow-100/10'
      case 'graph_run': return 'text-orange-400 bg-orange-100/10'
      case 'events_load': return 'text-pink-400 bg-pink-100/10'
      case 'events_clear': return 'text-gray-400 bg-gray-100/10'
      default: return 'text-cyan-400 bg-cyan-100/10'
    }
  }

  const getStrategyBadge = (strategy: string) => {
    switch (strategy) {
      case 'full_pipeline':
        return { color: 'bg-blue-100/10 text-blue-400', label: 'Full Pipeline' }
      case 'events_scenario':
        return { color: 'bg-purple-100/10 text-purple-400', label: 'Events Scenario' }
      case 'data_only':
        return { color: 'bg-green-100/10 text-green-400', label: 'Data Only' }
      case 'manual_steps':
        return { color: 'bg-orange-100/10 text-orange-400', label: 'Manual Steps' }
      default:
        return { color: 'bg-gray-100/10 text-gray-400', label: 'Unknown' }
    }
  }

  const formatStepInfo = (info: any) => {
    if (typeof info === 'string') return info
    return JSON.stringify(info, null, 2)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl flex items-center">
            <CpuChipIcon className="mr-3 h-8 w-8 text-blue-400" />
            Activity Trace
          </h1>
          <p className="mt-2 text-gray-300">
            Monitor and analyze automated workflows
          </p>
        </div>
      </div>

      {/* Quick Objectives */}
      <div className="glass-effect rounded-lg p-6">
        <h3 className="text-lg font-medium text-white mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickObjectives.map((item, index) => {
            const Icon = item.icon
            return (
              <motion.button
                key={index}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setObjective(item.objective)}
                className="p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-all text-left"
              >
                <div className={`inline-flex items-center justify-center w-10 h-10 rounded-lg ${item.color} mb-3`}>
                  <Icon className="h-5 w-5 text-white" />
                </div>
                <h4 className="font-medium text-white mb-1">{item.title}</h4>
                <p className="text-sm text-gray-400 line-clamp-2">{item.objective}</p>
              </motion.button>
            )
          })}
        </div>
      </div>

      {/* Objective Input */}
      <div className="glass-effect rounded-lg p-6">
        <div className="flex items-center space-x-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Agent Objective
            </label>
            <textarea
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
              placeholder="Describe what you want the Mumbai SurgeOps agents to accomplish..."
              className="w-full h-20 px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            />
          </div>
          
          <button
            onClick={() => runAgentMutation.mutate(objective)}
            disabled={!objective.trim() || runAgentMutation.isLoading}
            className="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {runAgentMutation.isLoading ? (
              <>
                <LoadingSpinner />
                Executing...
              </>
            ) : (
              <>
                <PlayIcon className="mr-2 h-5 w-5" />
                Execute
              </>
            )}
          </button>
        </div>
      </div>

      {/* Results */}
      {result && (
        <div className="space-y-6">
          {/* Classification & Summary */}
          <div className="glass-effect rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-white">Execution Summary</h3>
              {result.classification && (
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-400">Strategy:</span>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStrategyBadge(result.classification.strategy).color}`}>
                    {getStrategyBadge(result.classification.strategy).label}
                  </span>
                </div>
              )}
            </div>
            
            {result.error ? (
              <div className="flex items-center p-4 bg-red-100/10 border border-red-500/20 rounded-lg">
                <XCircleIcon className="h-5 w-5 text-red-400 mr-3" />
                <div>
                  <p className="text-red-400 font-medium">Execution Failed</p>
                  <p className="text-red-300 text-sm">{result.error}</p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {result.summary && (
                  <div className="flex items-center p-4 bg-green-100/10 border border-green-500/20 rounded-lg">
                    <CheckCircleIcon className="h-5 w-5 text-green-400 mr-3" />
                    <div>
                      <p className="text-green-400 font-medium">Execution Completed</p>
                      <p className="text-green-300 text-sm">{result.summary}</p>
                    </div>
                  </div>
                )}
                
                {result.classification?.reasoning && (
                  <div className="p-4 bg-blue-100/10 border border-blue-500/20 rounded-lg">
                    <p className="text-blue-400 font-medium mb-1">Classification Reasoning</p>
                    <p className="text-blue-300 text-sm">{result.classification.reasoning}</p>
                  </div>
                )}
                
                {result.results && (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {Object.entries(result.results).map(([key, value]) => (
                      <div key={key} className="bg-white/5 rounded-lg p-3">
                        <p className="text-xs text-gray-400 uppercase tracking-wide">{key.replace('_', ' ')}</p>
                        <p className="text-lg font-bold text-white">{String(value)}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Execution Timeline */}
          {result.history && result.history.length > 0 && (
            <div className="glass-effect rounded-lg p-6">
              <h3 className="text-lg font-medium text-white mb-6">Execution Timeline</h3>
              
              <div className="space-y-4">
                {result.history.map((step, index) => {
                  const Icon = getToolIcon(step.tool)
                  const isSelected = selectedStep === index
                  
                  return (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className={`relative cursor-pointer transition-all ${
                        isSelected ? 'bg-white/10' : 'bg-white/5 hover:bg-white/8'
                      } rounded-lg p-4`}
                      onClick={() => setSelectedStep(isSelected ? null : index)}
                    >
                      <div className="flex items-center space-x-4">
                        {/* Step indicator */}
                        <div className="flex-shrink-0">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${getToolColor(step.tool, step.ok)}`}>
                            <Icon className="h-5 w-5" />
                          </div>
                        </div>
                        
                        {/* Step info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2">
                            <h4 className="font-medium text-white">
                              Step {step.step}: {step.tool}
                            </h4>
                            {step.ok ? (
                              <CheckCircleIcon className="h-4 w-4 text-green-400" />
                            ) : (
                              <XCircleIcon className="h-4 w-4 text-red-400" />
                            )}
                          </div>
                          
                          <div className="flex items-center space-x-4 mt-1 text-sm text-gray-400">
                            <span className="flex items-center">
                              <ClockIcon className="mr-1 h-3 w-3" />
                              {step.timestamp || 'Just now'}
                            </span>
                            <span className={step.ok ? 'text-green-400' : 'text-red-400'}>
                              {step.ok ? 'Success' : 'Failed'}
                            </span>
                          </div>
                        </div>
                        
                        {/* Expand indicator */}
                        <div className="flex-shrink-0">
                          <EyeIcon className={`h-4 w-4 transition-transform ${isSelected ? 'rotate-180' : ''} text-gray-400`} />
                        </div>
                      </div>
                      
                      {/* Expanded details */}
                      <AnimatePresence>
                        {isSelected && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mt-4 pt-4 border-t border-white/10"
                          >
                            <div className="bg-black/20 rounded-lg p-3 max-h-48 overflow-y-auto">
                              <h5 className="text-sm font-medium text-gray-300 mb-2">Step Details</h5>
                              <pre className="text-xs text-gray-400 whitespace-pre-wrap overflow-x-auto line-clamp-3">
                                {formatStepInfo(step.info)}
                              </pre>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                      
                      {/* Connection line */}
                      {index < result.history!.length - 1 && (
                        <div className="absolute left-9 top-16 w-0.5 h-6 bg-white/20" />
                      )}
                    </motion.div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default AgentTrace
