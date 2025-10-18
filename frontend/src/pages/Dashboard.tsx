import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { format, addHours, subHours } from 'date-fns'
import {
  PlayIcon,
  ExclamationTriangleIcon,
  ClockIcon,
  ChartBarIcon,
  MapPinIcon,
  CalendarIcon,
  UsersIcon,
  BuildingOffice2Icon,
  CpuChipIcon,
  SparklesIcon,
  BoltIcon
} from '@heroicons/react/24/outline'
import { apiService, PipelineRun } from '../services/api'
import MetricsCard from '../components/MetricsCard'
import AgentStatusCard from '../components/AgentStatusCard'
import SurgeChart from '../components/SurgeChart'
import LoadingSpinner from '../components/LoadingSpinner'
import AICommandInterface from '../components/AICommandInterface'

const Dashboard: React.FC = () => {
  const [isRunning, setIsRunning] = useState(false)
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [selectedWard, setSelectedWard] = useState('Ward-A')
  const [showAIInterface, setShowAIInterface] = useState(false)
  const queryClient = useQueryClient()

  // Health check query
  const { data: healthData, isLoading: healthLoading } = useQuery(
    'health',
    () => apiService.health(),
    { 
      refetchInterval: 30000,
      retry: 3 
    }
  )

  // Recent forecasts query
  const { data: forecasts, isLoading: forecastsLoading, refetch: refetchForecasts } = useQuery(
    ['forecasts', selectedWard],
    () => apiService.getForecasts({ 
      ward: selectedWard,
      start: format(subHours(new Date(), 6), 'yyyy-MM-dd\'T\'HH:mm:ss\'Z\''),
      end: format(addHours(new Date(), 72), 'yyyy-MM-dd\'T\'HH:mm:ss\'Z\'')
    }),
    { 
      refetchInterval: autoRefresh ? 10000 : false,
      enabled: !!selectedWard 
    }
  )

  // Risk breakdown query
  const { data: riskData, isLoading: riskLoading } = useQuery(
    'risk-breakdown',
    () => apiService.getRiskBreakdown(),
    { 
      refetchInterval: autoRefresh ? 15000 : false 
    }
  )

  // Recent advisories query
  const { data: advisories, isLoading: advisoriesLoading } = useQuery(
    ['advisories', selectedWard],
    () => apiService.getAdvisories({ 
      ward: selectedWard,
      start: format(subHours(new Date(), 24), 'yyyy-MM-dd\'T\'HH:mm:ss\'Z\'')
    }),
    { 
      refetchInterval: autoRefresh ? 20000 : false,
      enabled: !!selectedWard 
    }
  )

  // Pipeline run mutation
  const runPipelineMutation = useMutation(
    (params: any) => apiService.runPipeline(params),
    {
      onMutate: () => {
        setIsRunning(true)
        toast.loading('Running multi-agent pipeline...')
      },
      onSuccess: (data: PipelineRun) => {
        toast.dismiss()
        toast.success(`Pipeline completed! Generated ${data.forecasts_written} forecasts, ${data.schedules_written} schedules`)
        queryClient.invalidateQueries()
      },
      onError: (error: any) => {
        toast.dismiss()
        toast.error(`Pipeline failed: ${error.message}`)
      },
      onSettled: () => {
        setIsRunning(false)
      }
    }
  )

  // Graph pipeline mutation (multi-agent)
  const runGraphMutation = useMutation(
    (params: any) => apiService.runGraphPipeline(params),
    {
      onMutate: () => {
        setIsRunning(true)
        toast.loading('Running advanced multi-agent orchestration...')
      },
      onSuccess: (data: PipelineRun) => {
        toast.dismiss()
        toast.success(`Advanced pipeline completed! Version: ${data.version}`)
        queryClient.invalidateQueries()
      },
      onError: (error: any) => {
        toast.dismiss()
        toast.error(`Advanced pipeline failed: ${error.message}`)
      },
      onSettled: () => {
        setIsRunning(false)
      }
    }
  )

  const handleRunPipeline = (useGraph = false) => {
    const params = {
      obs_back_hours: 6,
      forecast_horizon_hours: 72,
      schedule_days: 2,
      languages: ['en', 'hi', 'mr']
    }

    if (useGraph) {
      runGraphMutation.mutate(params)
    } else {
      runPipelineMutation.mutate(params)
    }
  }

  const handleRefreshData = () => {
    queryClient.invalidateQueries()
    toast.success('Data refreshed')
  }

  // Calculate metrics from forecasts
  const totalDemand = forecasts?.reduce((sum, f) => sum + f.demand, 0) || 0
  const avgDemand = forecasts?.length ? Math.round(totalDemand / forecasts.length) : 0
  const peakDemand = Math.max(...(forecasts?.map(f => f.demand) || [0]))

  // Agent status simulation
  const agentStatus = [
    { name: 'Data Ingestion Agent', status: (healthData?.status === 'ok' ? 'active' : 'idle') as 'active' | 'idle' | 'monitoring' | 'error', lastAction: 'Fetched AQI, weather data', confidence: 95 },
    { name: 'Forecast Agent', status: (forecasts?.length ? 'active' : 'idle') as 'active' | 'idle' | 'monitoring' | 'error', lastAction: 'Generated 72h demand forecast', confidence: 88 },
    { name: 'Operations Agent', status: 'active' as 'active' | 'idle' | 'monitoring' | 'error', lastAction: 'Optimized staff schedules', confidence: 92 },
    { name: 'Advisory Agent', status: (advisories?.length ? 'active' : 'idle') as 'active' | 'idle' | 'monitoring' | 'error', lastAction: 'Created multilingual advisories', confidence: 94 },
    { name: 'Safety Agent', status: 'monitoring' as 'active' | 'idle' | 'monitoring' | 'error', lastAction: 'Content safety checks', confidence: 99 }
  ]

  return (
    <div className="space-y-6">
      {/* Enhanced Header with Mumbai Branding */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-900/50 via-purple-900/50 to-blue-900/50 backdrop-blur-xl border border-white/10">
        <div className="absolute inset-0 opacity-20">
          <div className="w-full h-full bg-gradient-to-br from-white/5 to-transparent"></div>
        </div>
        <div className="relative px-8 py-8">
          <div className="flex flex-col space-y-6 lg:flex-row lg:items-center lg:justify-between lg:space-y-0">
            <div className="flex items-center space-x-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 shadow-2xl">
                <BuildingOffice2Icon className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white lg:text-4xl">
                  SurgeOps Mumbai
                </h1>
                <p className="mt-2 text-lg text-blue-200">
                  Citywide patient flow management
                </p>
                <div className="mt-2 flex items-center space-x-4 text-sm text-gray-300">
                  <span className="flex items-center">
                    <div className="mr-2 h-2 w-2 rounded-full bg-green-400 animate-pulse"></div>
                    System Active
                  </span>
                  <span className="flex items-center">
                    <ClockIcon className="mr-1 h-4 w-4" />
                    Last Updated: {new Date().toLocaleTimeString('en-IN')}
                  </span>
                  <span className="flex items-center">
                    <MapPinIcon className="mr-1 h-4 w-4" />
                    Mumbai, Maharashtra
                  </span>
                </div>
              </div>
            </div>
            
            <div className="flex flex-col space-y-3 sm:flex-row sm:space-x-3 sm:space-y-0">
              <button
                onClick={() => setShowAIInterface(true)}
                className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 px-6 py-3 text-sm font-semibold text-white shadow-lg hover:from-purple-700 hover:to-pink-700 transition-all duration-200 transform hover:scale-105"
              >
                <SparklesIcon className="mr-2 h-5 w-5" />
                Assistant
              </button>
              <button
                onClick={() => runPipelineMutation.mutate({})}
                disabled={runPipelineMutation.isLoading}
                className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 px-6 py-3 text-sm font-semibold text-white shadow-lg hover:from-blue-700 hover:to-cyan-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105"
              >
                {runPipelineMutation.isLoading ? (
                  <>
                    <LoadingSpinner />
                    <span className="ml-2">Processing...</span>
                  </>
                ) : (
                  <>
                    <PlayIcon className="mr-2 h-5 w-5" />
                    Run Analysis
                  </>
                )}
              </button>
              <button
                onClick={() => runGraphMutation.mutate({})}
                disabled={runGraphMutation.isLoading}
                className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-lg hover:from-green-700 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105"
              >
                {runGraphMutation.isLoading ? (
                  <>
                    <LoadingSpinner />
                    <span className="ml-2">Orchestrating...</span>
                  </>
                ) : (
                  <>
                    <BoltIcon className="mr-2 h-5 w-5" />
                    Smart Update
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* System Status */}
      <div className="rounded-lg glass-effect p-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium text-white">System Status</h3>
          <div className="flex items-center space-x-2">
            <div className={`h-3 w-3 rounded-full ${healthData?.status === 'ok' ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
            <span className="text-sm text-gray-300">
              {healthLoading ? 'Checking...' : healthData?.status === 'ok' ? 'All systems operational' : 'System issues detected'}
            </span>
          </div>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <MetricsCard
          title="Total Predicted Demand"
          value={totalDemand.toLocaleString()}
          change={`+${Math.round((totalDemand / 1000) * 100) / 100}K from baseline`}
          icon={UsersIcon}
          trend="up"
          loading={forecastsLoading}
        />
        <MetricsCard
          title="Peak Demand"
          value={peakDemand.toString()}
          change="Next 72 hours"
          icon={ChartBarIcon}
          trend="neutral"
          loading={forecastsLoading}
        />
        <MetricsCard
          title="Active Wards"
          value="3"
          change="Mumbai zones"
          icon={BuildingOffice2Icon}
          trend="neutral"
          loading={false}
        />
        <MetricsCard
          title="Active Services"
          value={agentStatus.filter(a => a.status === 'active').length.toString()}
          change={`${agentStatus.length} total`}
          icon={CpuChipIcon}
          trend="up"
          loading={false}
        />
      </div>

      {/* Ward Selection */}
      <div className="flex items-center space-x-4">
        <label className="text-sm font-medium text-white">Ward Selection:</label>
        <select
          value={selectedWard}
          onChange={(e) => setSelectedWard(e.target.value)}
          className="rounded-lg bg-white/10 border-white/20 text-white focus:ring-primary-500"
        >
          <option value="Ward-A">Ward-A (Central Mumbai)</option>
          <option value="Ward-B">Ward-B (South Mumbai)</option>
          <option value="Ward-C">Ward-C (North Mumbai)</option>
        </select>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Agent Status */}
        <div className="rounded-lg glass-effect p-6">
          <h3 className="mb-4 text-lg font-medium text-white">Automation Status</h3>
          <div className="space-y-4">
            {agentStatus.map((agent, index) => (
              <AgentStatusCard
                key={agent.name}
                name={agent.name}
                status={agent.status}
                lastAction={agent.lastAction}
                confidence={agent.confidence}
                delay={index * 0.1}
              />
            ))}
          </div>
        </div>

        {/* Risk Assessment */}
        <div className="rounded-lg glass-effect p-6">
          <h3 className="mb-4 text-lg font-medium text-white">Risk Assessment</h3>
          {riskLoading ? (
            <LoadingSpinner />
          ) : riskData && riskData.length > 0 ? (
            <div className="space-y-3">
              {riskData.map((risk) => (
                <motion.div
                  key={risk.ward}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-lg bg-white/5 p-4"
                >
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium text-white">{risk.ward}</h4>
                    <span className={`rounded-full px-2 py-1 text-xs font-medium ${
                      risk.risk_level === 'high' ? 'bg-red-100 text-red-800' :
                      risk.risk_level === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {risk.risk_level}
                    </span>
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-4 text-sm text-gray-300">
                    <div>AQI Factor: {Math.round(risk.aqi_factor * 100)}%</div>
                    <div>Weather: {Math.round(risk.weather_factor * 100)}%</div>
                    <div>Events: {Math.round(risk.event_factor * 100)}%</div>
                    <div>Predicted: {Math.round(risk.predicted_demand)}</div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center text-gray-400">
              <ExclamationTriangleIcon className="mx-auto h-12 w-12" />
              <p className="mt-2">No risk data available</p>
            </div>
          )}
        </div>
      </div>

      {/* Surge Forecast Chart */}
      <div className="rounded-lg glass-effect p-6">
        <h3 className="mb-4 text-lg font-medium text-white">Demand Forecast - {selectedWard}</h3>
        {forecastsLoading ? (
          <LoadingSpinner />
        ) : forecasts && forecasts.length > 0 ? (
          <SurgeChart data={forecasts} />
        ) : (
          <div className="text-center text-gray-400 py-8">
            <ChartBarIcon className="mx-auto h-12 w-12" />
            <p className="mt-2">No forecast data available</p>
            <p className="text-sm">Run the pipeline to generate predictions</p>
          </div>
        )}
      </div>

      {/* Recent Advisories */}
      <div className="rounded-lg glass-effect p-6">
        <h3 className="mb-4 text-lg font-medium text-white">Recent Advisories</h3>
        {advisoriesLoading ? (
          <LoadingSpinner />
        ) : advisories && advisories.length > 0 ? (
          <div className="space-y-4">
            {advisories.slice(0, 3).map((advisory, index) => (
              <motion.div
                key={`${advisory.ward}-${advisory.ts}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="rounded-lg bg-white/5 p-4 border-l-4 border-blue-500"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-white">{advisory.ward}</span>
                  <span className="text-xs text-gray-400">
                    {format(new Date(advisory.ts), 'MMM dd, HH:mm')} • {advisory.language.toUpperCase()}
                  </span>
                </div>
                <p className="mt-2 text-sm text-gray-300 break-words line-clamp-3">{advisory.content}</p>
                {advisory.evidence && advisory.evidence.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {advisory.evidence.map((evidence, i) => (
                      <span
                        key={i}
                        className="inline-block rounded bg-blue-100/10 px-2 py-1 text-xs text-blue-300"
                      >
                        {evidence}
                      </span>
                    ))}
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center text-gray-400 py-8">
            <CalendarIcon className="mx-auto h-12 w-12" />
            <p className="mt-2">No advisories generated yet</p>
            <p className="text-sm">Run the pipeline to create multilingual advisories</p>
          </div>
        )}
      </div>

      {/* AI Command Interface */}
      <AICommandInterface
        isOpen={showAIInterface}
        onClose={() => setShowAIInterface(false)}
      />
    </div>
  )
}

export default Dashboard
