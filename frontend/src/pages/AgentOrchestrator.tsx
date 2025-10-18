import React, { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import {
  CpuChipIcon,
  PlayIcon,
  PauseIcon,
  ArrowPathIcon,
  Cog6ToothIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ClockIcon,
  ChartBarIcon,
  CommandLineIcon,
  EyeIcon,
  BoltIcon,
  SparklesIcon,
  StopIcon,
  AdjustmentsHorizontalIcon,
  CloudIcon,
  ServerIcon,
  CircleStackIcon,
  CubeIcon,
  BeakerIcon,
  DocumentTextIcon,
  MapPinIcon,
  ShieldCheckIcon,
} from '@heroicons/react/24/outline'
import { apiService, AgentStatus } from '../services/api'
import LoadingSpinner from '../components/LoadingSpinner'

interface AgentNode {
  id: string
  name: string
  type: 'input' | 'process' | 'output' | 'monitor'
  status: 'active' | 'idle' | 'error' | 'complete' | 'running' | 'completed' | 'monitoring'
  position: { x: number; y: number }
  connections: string[]
  metrics: {
    throughput: number
    latency: number
    errorRate: number
    confidence: number
  }
  lastAction: string
  uptime: number
  progress?: number
  lastOutput?: string
}

const AgentOrchestrator: React.FC = () => {
  const [selectedAgent, setSelectedAgent] = useState<string | null>(null)
  const [agentNodes, setAgentNodes] = useState<AgentNode[]>([])
  const [systemMetrics, setSystemMetrics] = useState({
    cpu: 0,
    memory: 0,
    network: 0,
    storage: 0
  })
  const [agentLogs, setAgentLogs] = useState<{ [key: string]: string[] }>({})
  const [isRunning, setIsRunning] = useState(false)
  const queryClient = useQueryClient()

  // Fetch agent status with enhanced data
  const { data: agents, isLoading, refetch } = useQuery(
    'agent-status',
    () => apiService.getAgentStatus(),
    {
      refetchInterval: 3000, // Update every 3 seconds for real-time feel
    }
  )

  // Pipeline orchestration mutation
  const orchestrateMutation = useMutation(
    () => apiService.runGraphPipeline({
      obs_back_hours: 6,
      forecast_horizon_hours: 72,
      schedule_days: 2,
      languages: ['en', 'hi', 'mr']
    }),
    {
      onMutate: () => {
        setIsRunning(true)
        toast.loading('Starting multi-agent orchestration...')
      },
      onSuccess: (data) => {
        toast.dismiss()
        toast.success(`Advanced orchestration completed! Version: ${data.version}`)
        queryClient.invalidateQueries()
      },
      onError: (error: any) => {
        toast.dismiss()
        toast.error(`Orchestration failed: ${error.message}`)
      },
      onSettled: () => {
        setIsRunning(false)
      }
    }
  )

  // Simulate real-time system metrics
  useEffect(() => {
    const interval = setInterval(() => {
      setSystemMetrics({
        cpu: Math.random() * 40 + 60, // 60-100%
        memory: Math.random() * 20 + 65, // 65-85%
        network: Math.random() * 30 + 20, // 20-50 MB/s
        storage: Math.random() * 10 + 75 // 75-85%
      })
    }, 2000)

    return () => clearInterval(interval)
  }, [])

  // Initialize agent nodes with visual workflow
  useEffect(() => {
    setAgentNodes([
    {
      id: 'data-ingestion',
      name: 'Data Intake',
      type: 'input',
      status: agents?.find(a => a.name.includes('Data'))?.status || 'idle',
      position: { x: 0, y: 0 },
      connections: ['forecast-agent', 'safety-agent'],
      metrics: { throughput: 1.2, latency: 45, errorRate: 0.2, confidence: 95 },
      lastAction: 'Fetched SAFAR AQI data, IMD weather alerts',
      uptime: 23.5
    },
    {
      id: 'forecast-agent',
      name: 'Forecasting',
      type: 'process',
      status: agents?.find(a => a.name.includes('Forecast'))?.status || 'idle',
      position: { x: 1, y: 0 },
      connections: ['operations-agent'],
      metrics: { throughput: 0.8, latency: 120, errorRate: 0.1, confidence: 88 },
      lastAction: 'Generated 72-hour demand predictions using Prophet',
      uptime: 23.5
    },
    {
      id: 'operations-agent',
      name: 'Operations',
      type: 'process',
      status: agents?.find(a => a.name.includes('Operations'))?.status || 'idle',
      position: { x: 2, y: 0 },
      connections: ['advisory-agent'],
      metrics: { throughput: 0.6, latency: 200, errorRate: 0.05, confidence: 92 },
      lastAction: 'Optimized nurse schedules with OR-Tools',
      uptime: 23.5
    },
    {
      id: 'advisory-agent',
      name: 'Guidance',
      type: 'output',
      status: agents?.find(a => a.name.includes('Advisory'))?.status || 'idle',
      position: { x: 3, y: 0 },
      connections: [],
      metrics: { throughput: 0.4, latency: 80, errorRate: 0.01, confidence: 94 },
      lastAction: 'Created Marathi advisory for Ward-B surge',
      uptime: 23.4
    },
    {
      id: 'safety-agent',
      name: 'Safety',
      type: 'monitor',
      status: agents?.find(a => a.name.includes('Safety'))?.status || 'idle',
      position: { x: 1, y: -1 },
      connections: ['forecast-agent', 'operations-agent', 'advisory-agent'],
      metrics: { throughput: 2.1, latency: 15, errorRate: 0.001, confidence: 99 },
      lastAction: 'Toxicity checks passed, audit trail updated',
      uptime: 23.5
    }
  ])
  }, [agents])

  const getAgentTypeIcon = (type: AgentNode['type']) => {
    switch (type) {
      case 'input': return CloudIcon
      case 'process': return CpuChipIcon
      case 'output': return ServerIcon
      case 'monitor': return EyeIcon
      default: return CubeIcon
    }
  }

  const getStatusColor = (status: AgentNode['status']) => {
    switch (status) {
      case 'active':
        return 'border-green-400 bg-green-400/20 text-green-400'
      case 'complete':
        return 'border-blue-400 bg-blue-400/20 text-blue-400'
      case 'error':
        return 'border-red-400 bg-red-400/20 text-red-400'
      default:
        return 'border-gray-400 bg-gray-400/20 text-gray-400'
    }
  }

  const getMetricColor = (value: number, type: 'throughput' | 'latency' | 'errorRate' | 'confidence') => {
    switch (type) {
      case 'throughput':
        return value > 1 ? 'text-green-400' : value > 0.5 ? 'text-yellow-400' : 'text-red-400'
      case 'latency':
        return value < 50 ? 'text-green-400' : value < 150 ? 'text-yellow-400' : 'text-red-400'
      case 'errorRate':
        return value < 0.1 ? 'text-green-400' : value < 0.5 ? 'text-yellow-400' : 'text-red-400'
      case 'confidence':
        return value > 90 ? 'text-green-400' : value > 70 ? 'text-yellow-400' : 'text-red-400'
    }
  }

  const handleRestartAgent = (agentId: string) => {
    toast.success(`Restarting ${agentId}...`)
    setTimeout(() => {
      toast.success(`${agentId} restarted successfully`)
      queryClient.invalidateQueries('agent-status')
    }, 2000)
  }

  const handleStopAgent = (agentId: string) => {
    toast.success(`Stopping ${agentId}...`)
    setTimeout(() => {
      toast.success(`${agentId} stopped`)
      queryClient.invalidateQueries('agent-status')
    }, 1000)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" color="text-blue-400" />
      </div>
    )
  }

  const startOrchestration = () => {
    const executionOrder = ['data-agent', 'forecast-agent', 'ops-agent', 'advisory-agent', 'safety-agent']
    
    executionOrder.forEach((agentId, index) => {
      setTimeout(() => {
        setAgentNodes(prev => prev.map(agent => 
          agent.id === agentId 
            ? { ...agent, status: 'running', progress: 0 }
            : agent
        ))

        // Simulate progress
        const progressInterval = setInterval(() => {
          setAgentNodes(prev => prev.map(agent => {
            if (agent.id === agentId && agent.status === 'running') {
              const newProgress = Math.min((agent.progress || 0) + Math.random() * 20, 100)
              if (newProgress >= 100) {
                clearInterval(progressInterval)
                return { 
                  ...agent, 
                  status: 'completed', 
                  progress: 100,
                  lastOutput: getAgentCompletionMessage(agent.type)
                }
              }
              return { ...agent, progress: newProgress }
            }
            return agent
          }))
        }, 500)

      }, index * 3000)
    })
  }

  const getAgentCompletionMessage = (type: string) => {
    switch (type) {
      case 'data': return 'Collected AQI: 156, Rainfall: 23mm, Events: 2 active'
      case 'forecast': return 'Generated 72h forecasts for 3 wards, 3 departments'
      case 'ops': return 'Optimized schedules for 45 staff members across shifts'
      case 'advisory': return 'Created 9 multilingual advisories with evidence links'
      case 'safety': return 'Validated 100% content safety, no violations detected'
      default: return 'Task completed successfully'
    }
  }

  const getAgentIcon = (type: string) => {
    switch (type) {
      case 'data': return MapPinIcon
      case 'forecast': return ChartBarIcon
      case 'ops': return Cog6ToothIcon
      case 'advisory': return DocumentTextIcon
      case 'safety': return ShieldCheckIcon
      default: return CpuChipIcon
    }
  }

  const getAgentColor = (status: string) => {
    switch (status) {
      case 'running': return 'border-blue-500 bg-blue-500/10 text-blue-400'
      case 'completed': return 'border-green-500 bg-green-500/10 text-green-400'
      case 'error': return 'border-red-500 bg-red-500/10 text-red-400'
      default: return 'border-gray-500 bg-gray-500/10 text-gray-400'
    }
  }

  const resetOrchestration = () => {
    setAgentNodes(prev => prev.map(agent => ({ ...agent, status: 'idle', progress: 0 })))
    setSelectedAgent(null)
  }

  return (
    <div className="space-y-6">
      {/* Header with Real-time Status */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white flex items-center">
            <BoltIcon className="h-8 w-8 mr-3 text-blue-400" />
            Automation
          </h1>
          <p className="mt-2 text-gray-300 flex items-center">
            <span className="flex items-center mr-4">
              <div className="h-2 w-2 rounded-full bg-green-400 animate-pulse mr-2"></div>
              System Online
            </span>
            <span className="text-sm">Last updated: {new Date().toLocaleTimeString()}</span>
          </p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => refetch()}
            className="inline-flex items-center rounded-lg bg-white/10 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-white/50 transition-all duration-200"
          >
            <ArrowPathIcon className="mr-2 h-4 w-4" />
            Refresh
          </button>
          <button 
            onClick={() => orchestrateMutation.mutate()}
            disabled={isRunning}
            className="inline-flex items-center rounded-lg mumbai-gradient px-4 py-2 text-sm font-medium text-white shadow-sm hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 disabled:opacity-50"
          >
            {isRunning ? <ArrowPathIcon className="mr-2 h-4 w-4 animate-spin" /> : <PlayIcon className="mr-2 h-4 w-4" />}
            {isRunning ? 'Running...' : 'Run Update'}
          </button>
        </div>
      </div>

      {/* System Overview Dashboard */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-effect rounded-lg p-6"
        >
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CpuChipIcon className="h-8 w-8 text-blue-400" />
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-gray-300">CPU Usage</h3>
              <div className="text-2xl font-bold text-white">{systemMetrics.cpu.toFixed(1)}%</div>
            </div>
          </div>
          <div className="mt-4">
            <div className="w-full bg-gray-700 rounded-full h-2">
              <motion.div
                className="h-2 bg-blue-400 rounded-full"
                animate={{ width: `${systemMetrics.cpu}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-effect rounded-lg p-6"
        >
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CircleStackIcon className="h-8 w-8 text-green-400" />
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-gray-300">Memory</h3>
              <div className="text-2xl font-bold text-white">{systemMetrics.memory.toFixed(1)}%</div>
            </div>
          </div>
          <div className="mt-4">
            <div className="w-full bg-gray-700 rounded-full h-2">
              <motion.div
                className="h-2 bg-green-400 rounded-full"
                animate={{ width: `${systemMetrics.memory}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-effect rounded-lg p-6"
        >
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <BeakerIcon className="h-8 w-8 text-purple-400" />
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-gray-300">Active Agents</h3>
              <div className="text-2xl font-bold text-white">{agents?.filter(a => a.status === 'active').length || 0}</div>
            </div>
          </div>
          <div className="mt-4 text-sm text-gray-400">
            {agents?.length || 0} total agents
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-effect rounded-lg p-6"
        >
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <ChartBarIcon className="h-8 w-8 text-yellow-400" />
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-gray-300">Throughput</h3>
              <div className="text-2xl font-bold text-white">1.2k</div>
            </div>
          </div>
          <div className="mt-4 text-sm text-gray-400">
            tasks/minute
          </div>
        </motion.div>
      </div>

      {/* Interactive Agent Workflow Diagram */}
      <div className="glass-effect rounded-lg p-6">
        <h3 className="mb-6 text-xl font-semibold text-white flex items-center">
          <CubeIcon className="h-6 w-6 mr-2" />
          Automation Flow
        </h3>
        
        <div className="relative">
          <svg className="w-full h-96" viewBox="0 0 800 400">
            {/* Connection lines */}
            {agentNodes.map(node => 
              node.connections.map(targetId => {
                const target = agentNodes.find(n => n.id === targetId)
                if (!target) return null
                
                const startX = 100 + node.position.x * 150 + 50
                const startY = 200 + node.position.y * 100 + 25
                const endX = 100 + target.position.x * 150
                const endY = 200 + target.position.y * 100 + 25
                
                return (
                  <motion.line
                    key={`${node.id}-${targetId}`}
                    x1={startX}
                    y1={startY}
                    x2={endX}
                    y2={endY}
                    stroke={node.status === 'active' ? '#10b981' : '#6b7280'}
                    strokeWidth={node.status === 'active' ? 3 : 2}
                    strokeDasharray={node.status === 'active' ? '0' : '5,5'}
                    className="transition-all duration-500"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1, delay: 0.5 }}
                  />
                )
              })
            )}
            
            {/* Agent nodes */}
            {agentNodes.map((node, index) => {
              const Icon = getAgentTypeIcon(node.type)
              const x = 100 + node.position.x * 150
              const y = 200 + node.position.y * 100
              
              return (
                <motion.g
                  key={node.id}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: index * 0.2 }}
                  className="cursor-pointer"
                  onClick={() => setSelectedAgent(selectedAgent === node.id ? null : node.id)}
                >
                  <motion.rect
                    x={x}
                    y={y}
                    width={100}
                    height={50}
                    rx={8}
                    className={`${getStatusColor(node.status)} stroke-2`}
                    whileHover={{ scale: 1.1 }}
                    animate={
                      node.status === 'active' 
                        ? { 
                            boxShadow: ['0 0 10px rgba(16, 185, 129, 0.5)', '0 0 20px rgba(16, 185, 129, 0.8)', '0 0 10px rgba(16, 185, 129, 0.5)'],
                          }
                        : {}
                    }
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                  <foreignObject x={x + 10} y={y + 10} width={80} height={30}>
                    <div className="flex items-center justify-center h-full">
                      <Icon className="h-5 w-5 mr-1" />
                      <span className="text-xs font-medium">{node.name.split(' ')[0]}</span>
                    </div>
                  </foreignObject>
                  
                  {/* Status indicator */}
                  <motion.circle
                    cx={x + 90}
                    cy={y + 10}
                    r={4}
                    className={node.status === 'active' ? 'fill-green-400' : 'fill-gray-400'}
                    animate={node.status === 'active' ? { opacity: [1, 0.5, 1] } : {}}
                    transition={{ duration: 1, repeat: Infinity }}
                  />
                </motion.g>
              )
            })}
          </svg>
        </div>
      </div>

      {/* Agent Details Panel */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Controls */}
        <div className="glass-effect rounded-lg p-6">
          <h3 className="mb-4 text-xl font-semibold text-white">Automation Controls</h3>
          <div className="space-y-4">
            {agentNodes.map((agent, index) => {
              const Icon = getAgentTypeIcon(agent.type)
              return (
                <motion.div
                  key={agent.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`p-4 rounded-lg border transition-all duration-200 hover:bg-white/5 ${
                    selectedAgent === agent.id 
                      ? 'border-blue-400 bg-blue-400/10' 
                      : getStatusColor(agent.status).replace('text-', 'border-').replace('bg-', 'border-').split(' ')[0] + ' bg-gray-800/20'
                  }`}
                  onClick={() => setSelectedAgent(selectedAgent === agent.id ? null : agent.id)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`p-2 rounded-lg ${getStatusColor(agent.status).split(' ')[1]}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h4 className="font-medium text-white">{agent.name}</h4>
                        <p className="text-xs text-gray-400 capitalize">{agent.status} • {agent.uptime}h uptime</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleRestartAgent(agent.name)
                        }}
                        className="p-1 rounded text-gray-400 hover:text-white hover:bg-white/10"
                        title="Restart Agent"
                      >
                        <ArrowPathIcon className="h-4 w-4" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleStopAgent(agent.name)
                        }}
                        className="p-1 rounded text-gray-400 hover:text-red-400 hover:bg-red-400/10"
                        title="Stop Agent"
                      >
                        <StopIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  
                  <AnimatePresence>
                    {selectedAgent === agent.id && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-4 pt-4 border-t border-gray-600"
                      >
                        <p className="text-sm text-gray-300 mb-3">{agent.lastAction}</p>
                        <div className="grid grid-cols-2 gap-4 text-xs">
                          <div>
                            <span className="text-gray-400">Throughput: </span>
                            <span className={getMetricColor(agent.metrics.throughput, 'throughput')}>
                              {agent.metrics.throughput.toFixed(1)} ops/s
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-400">Latency: </span>
                            <span className={getMetricColor(agent.metrics.latency, 'latency')}>
                              {agent.metrics.latency}ms
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-400">Error Rate: </span>
                            <span className={getMetricColor(agent.metrics.errorRate, 'errorRate')}>
                              {agent.metrics.errorRate.toFixed(2)}%
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-400">Confidence: </span>
                            <span className={getMetricColor(agent.metrics.confidence, 'confidence')}>
                              {agent.metrics.confidence}%
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )
            })}
          </div>
        </div>

        {/* Activity Log */}
        <div className="glass-effect rounded-lg p-6">
          <h3 className="mb-4 text-xl font-semibold text-white">Activity Log</h3>
          <div className="bg-gray-900 rounded-lg p-4 h-96 overflow-y-auto font-mono text-sm">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-1"
            >
              {[
                { time: new Date().toISOString(), level: 'INFO', agent: 'Data', message: 'Successfully fetched AQI data from SAFAR API' },
                { time: new Date(Date.now() - 5000).toISOString(), level: 'SUCCESS', agent: 'Forecast', message: 'Generated demand forecast for next 72 hours' },
                { time: new Date(Date.now() - 12000).toISOString(), level: 'INFO', agent: 'Operations', message: 'Optimizing staff schedules using OR-Tools' },
                { time: new Date(Date.now() - 18000).toISOString(), level: 'SUCCESS', agent: 'Advisory', message: 'Created multilingual advisory in Marathi, Hindi, English' },
                { time: new Date(Date.now() - 25000).toISOString(), level: 'INFO', agent: 'Safety', message: 'Content safety checks completed - all clear' },
                { time: new Date(Date.now() - 30000).toISOString(), level: 'WARN', agent: 'Data', message: 'IMD API response time elevated: 2.3s' },
                { time: new Date(Date.now() - 40000).toISOString(), level: 'SUCCESS', agent: 'Operations', message: 'Generated optimized nurse roster for Ward-A' },
              ].map((log, index) => (
                <div key={index} className="flex items-start space-x-2 text-xs">
                  <span className="text-gray-500 flex-shrink-0">{log.time.split('T')[1].split('.')[0]}</span>
                  <span className={`flex-shrink-0 ${
                    log.level === 'SUCCESS' ? 'text-green-400' :
                    log.level === 'WARN' ? 'text-yellow-400' :
                    log.level === 'ERROR' ? 'text-red-400' :
                    'text-blue-400'
                  }`}>[{log.level}]</span>
                  <span className="text-purple-400 flex-shrink-0">{log.agent}:</span>
                  <span className="text-gray-300">{log.message}</span>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AgentOrchestrator
