import React, { useState } from 'react'
import { useQuery } from 'react-query'
import { motion } from 'framer-motion'
import { format, subDays, startOfWeek, endOfWeek } from 'date-fns'
import {
  ChartBarIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  ClockIcon,
  CalendarIcon,
  UserGroupIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  EyeIcon,
  DocumentArrowDownIcon
} from '@heroicons/react/24/outline'
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadialBarChart,
  RadialBar
} from 'recharts'
import { apiService } from '../services/api'
import LoadingSpinner from '../components/LoadingSpinner'

interface AnalyticsMetric {
  label: string
  value: string | number
  change: number
  trend: 'up' | 'down' | 'neutral'
  icon: React.ElementType
  color: string
}

const Analytics: React.FC = () => {
  const [timeRange, setTimeRange] = useState('7d')
  const [selectedMetric, setSelectedMetric] = useState('demand')
  const [showPredictions, setShowPredictions] = useState(true)
  
  // Mock historical data for charts
  const demandTrends = [
    { date: '2024-10-07', Ward_A: 85, Ward_B: 72, Ward_C: 95, predicted: 88 },
    { date: '2024-10-08', Ward_A: 92, Ward_B: 78, Ward_C: 103, predicted: 95 },
    { date: '2024-10-09', Ward_A: 88, Ward_B: 82, Ward_C: 108, predicted: 92 },
    { date: '2024-10-10', Ward_A: 96, Ward_B: 85, Ward_C: 115, predicted: 99 },
    { date: '2024-10-11', Ward_A: 104, Ward_B: 90, Ward_C: 128, predicted: 107 },
    { date: '2024-10-12', Ward_A: 118, Ward_B: 95, Ward_C: 142, predicted: 118 },
    { date: '2024-10-13', Ward_A: 125, Ward_B: 108, Ward_C: 156, predicted: 129 },
  ]

  const departmentUtilization = [
    { department: 'Emergency', utilization: 85, capacity: 100, surge_risk: 'High' },
    { department: 'General', utilization: 72, capacity: 150, surge_risk: 'Medium' },
    { department: 'Pediatrics', utilization: 65, capacity: 80, surge_risk: 'Low' },
    { department: 'ICU', utilization: 95, capacity: 40, surge_risk: 'Critical' },
  ]

  const surgePatterns = [
    { time: '00:00', weekday: 12, weekend: 8, festival: 25 },
    { time: '04:00', weekday: 8, weekend: 6, festival: 18 },
    { time: '08:00', weekday: 35, weekend: 22, festival: 45 },
    { time: '12:00', weekday: 65, weekend: 58, festival: 88 },
    { time: '16:00', weekday: 78, weekend: 72, festival: 105 },
    { time: '20:00', weekday: 85, weekend: 95, festival: 125 },
  ]

  const riskFactors = [
    { factor: 'AQI Level', impact: 68, color: '#ef4444' },
    { factor: 'Rainfall', impact: 45, color: '#3b82f6' },
    { factor: 'Festival Events', impact: 82, color: '#f59e0b' },
    { factor: 'Temperature', impact: 34, color: '#10b981' },
  ]

  const analyticsMetrics: AnalyticsMetric[] = [
    {
      label: 'Average Daily Demand',
      value: 312,
      change: 15.2,
      trend: 'up',
      icon: UserGroupIcon,
      color: 'text-blue-400'
    },
    {
      label: 'Peak Surge Incidents',
      value: 23,
      change: -8.5,
      trend: 'down',
      icon: ArrowTrendingUpIcon,
      color: 'text-green-400'
    },
    {
      label: 'Prediction Accuracy',
      value: '94.2%',
      change: 2.1,
      trend: 'up',
      icon: CheckCircleIcon,
      color: 'text-emerald-400'
    },
    {
      label: 'Response Time',
      value: '3.4min',
      change: -12.8,
      trend: 'down',
      icon: ClockIcon,
      color: 'text-purple-400'
    }
  ]

  const { data: forecasts, isLoading: forecastsLoading } = useQuery(
    'analytics-forecasts',
    () => apiService.getForecasts({
      start: format(subDays(new Date(), 7), 'yyyy-MM-dd\'T\'00:00:00\'Z\''),
      end: format(new Date(), 'yyyy-MM-dd\'T\'23:59:59\'Z\'')
    }),
    { refetchInterval: 60000 }
  )

  const getTrendIcon = (trend: string) => {
    return trend === 'up' ? ArrowUpIcon : trend === 'down' ? ArrowDownIcon : null
  }

  const getTrendColor = (trend: string) => {
    return trend === 'up' ? 'text-green-400' : trend === 'down' ? 'text-red-400' : 'text-gray-400'
  }

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'Critical': return 'text-red-400 bg-red-400/10'
      case 'High': return 'text-orange-400 bg-orange-400/10'
      case 'Medium': return 'text-yellow-400 bg-yellow-400/10'
      case 'Low': return 'text-green-400 bg-green-400/10'
      default: return 'text-gray-400 bg-gray-400/10'
    }
  }

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-lg bg-gray-900/95 p-3 shadow-lg border border-gray-700">
          <p className="text-white font-medium mb-2">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }} className="text-sm">
              {entry.dataKey}: {entry.value}
            </p>
          ))}
        </div>
      )
    }
    return null
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            Analytics Dashboard
          </h1>
          <p className="mt-2 text-gray-300">
            Deep insights and predictive analytics for Mumbai hospital surge management
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="rounded-lg bg-white/10 border-white/20 text-white focus:ring-primary-500"
          >
            <option value="24h">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
          </select>
          
          <button className="inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
            <DocumentArrowDownIcon className="mr-2 h-4 w-4" />
            Export Report
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {analyticsMetrics.map((metric, index) => {
          const TrendIcon = getTrendIcon(metric.trend)
          return (
            <motion.div
              key={metric.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="glass-effect rounded-lg p-6 hover:bg-white/10 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <metric.icon className={`h-8 w-8 ${metric.color}`} />
                  <div>
                    <p className="text-sm text-gray-400">{metric.label}</p>
                    <p className="text-2xl font-bold text-white">{metric.value}</p>
                  </div>
                </div>
                
                {TrendIcon && (
                  <div className={`flex items-center space-x-1 ${getTrendColor(metric.trend)}`}>
                    <TrendIcon className="h-4 w-4" />
                    <span className="text-sm font-medium">{Math.abs(metric.change)}%</span>
                  </div>
                )}
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Demand Trends */}
        <div className="glass-effect rounded-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-medium text-white">Demand Trends by Ward</h3>
            <div className="flex items-center space-x-2">
              <label className="flex items-center text-sm text-gray-300">
                <input
                  type="checkbox"
                  checked={showPredictions}
                  onChange={(e) => setShowPredictions(e.target.checked)}
                  className="mr-2"
                />
                Show Predictions
              </label>
            </div>
          </div>
          
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={demandTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                <XAxis 
                  dataKey="date" 
                  stroke="#9ca3af"
                  fontSize={12}
                  tickFormatter={(value) => format(new Date(value), 'MMM dd')}
                />
                <YAxis stroke="#9ca3af" fontSize={12} />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                
                <Line
                  type="monotone"
                  dataKey="Ward_A"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  dot={{ fill: '#3b82f6', strokeWidth: 2 }}
                />
                <Line
                  type="monotone"
                  dataKey="Ward_B"
                  stroke="#10b981"
                  strokeWidth={2}
                  dot={{ fill: '#10b981', strokeWidth: 2 }}
                />
                <Line
                  type="monotone"
                  dataKey="Ward_C"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  dot={{ fill: '#f59e0b', strokeWidth: 2 }}
                />
                
                {showPredictions && (
                  <Line
                    type="monotone"
                    dataKey="predicted"
                    stroke="#8b5cf6"
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    dot={{ fill: '#8b5cf6', strokeWidth: 2 }}
                  />
                )}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Department Utilization */}
        <div className="glass-effect rounded-lg p-6">
          <h3 className="text-lg font-medium text-white mb-6">Department Utilization</h3>
          
          <div className="space-y-4">
            {departmentUtilization.map((dept, index) => {
              const utilizationPercent = (dept.utilization / dept.capacity) * 100
              return (
                <motion.div
                  key={dept.department}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-white">{dept.department}</span>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-300">
                        {dept.utilization}/{dept.capacity}
                      </span>
                      <span className={`text-xs px-2 py-1 rounded-full ${getRiskColor(dept.surge_risk)}`}>
                        {dept.surge_risk}
                      </span>
                    </div>
                  </div>
                  
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all duration-300 ${
                        utilizationPercent >= 90 ? 'bg-red-500' :
                        utilizationPercent >= 75 ? 'bg-yellow-500' : 'bg-green-500'
                      }`}
                      style={{ width: `${Math.min(utilizationPercent, 100)}%` }}
                    />
                  </div>
                  
                  <div className="text-xs text-gray-400">
                    {Math.round(utilizationPercent)}% utilization
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Advanced Analytics */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Surge Patterns */}
        <div className="glass-effect rounded-lg p-6">
          <h3 className="text-lg font-medium text-white mb-6">Daily Surge Patterns</h3>
          
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={surgePatterns}>
                <defs>
                  <linearGradient id="weekdayGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1} />
                  </linearGradient>
                  <linearGradient id="weekendGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.1} />
                  </linearGradient>
                  <linearGradient id="festivalGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.1} />
                  </linearGradient>
                </defs>
                
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                <XAxis dataKey="time" stroke="#9ca3af" fontSize={12} />
                <YAxis stroke="#9ca3af" fontSize={12} />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                
                <Area
                  type="monotone"
                  dataKey="weekday"
                  stackId="1"
                  stroke="#3b82f6"
                  fill="url(#weekdayGradient)"
                />
                <Area
                  type="monotone"
                  dataKey="weekend"
                  stackId="2"
                  stroke="#10b981"
                  fill="url(#weekendGradient)"
                />
                <Area
                  type="monotone"
                  dataKey="festival"
                  stackId="3"
                  stroke="#f59e0b"
                  fill="url(#festivalGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Risk Factor Analysis */}
        <div className="glass-effect rounded-lg p-6">
          <h3 className="text-lg font-medium text-white mb-6">Environmental Risk Factors</h3>
          
          <div className="space-y-4">
            {riskFactors.map((factor, index) => (
              <motion.div
                key={factor.factor}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center justify-between"
              >
                <div className="flex items-center space-x-3">
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: factor.color }}
                  />
                  <span className="text-sm font-medium text-white">{factor.factor}</span>
                </div>
                
                <div className="flex items-center space-x-3">
                  <div className="w-24 bg-gray-700 rounded-full h-2">
                    <div
                      className="h-2 rounded-full transition-all duration-300"
                      style={{ 
                        width: `${factor.impact}%`,
                        backgroundColor: factor.color 
                      }}
                    />
                  </div>
                  <span className="text-sm text-gray-300 w-12 text-right">
                    {factor.impact}%
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
          
          <div className="mt-6 pt-4 border-t border-white/10">
            <div className="text-sm text-gray-400 mb-2">Impact Correlation</div>
            <div className="text-xs text-gray-500">
              Factors showing correlation with surge incidents over the past 30 days
            </div>
          </div>
        </div>
      </div>

      {/* Insights & Recommendations */}
      <div className="glass-effect rounded-lg p-6">
        <h3 className="text-lg font-medium text-white mb-6">AI-Generated Insights</h3>
        
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4"
          >
            <div className="flex items-center space-x-2 mb-3">
              <ArrowTrendingUpIcon className="h-5 w-5 text-blue-400" />
              <span className="text-sm font-medium text-blue-400">Surge Prediction</span>
            </div>
            <p className="text-sm text-gray-300">
              Ward-C shows 85% probability of surge in next 48 hours due to high AQI levels and upcoming festival.
            </p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="bg-green-500/10 border border-green-500/30 rounded-lg p-4"
          >
            <div className="flex items-center space-x-2 mb-3">
              <CheckCircleIcon className="h-5 w-5 text-green-400" />
              <span className="text-sm font-medium text-green-400">Optimization</span>
            </div>
            <p className="text-sm text-gray-300">
              Reallocating 3 nurses from Ward-B to Ward-A could improve response time by 18%.
            </p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="bg-orange-500/10 border border-orange-500/30 rounded-lg p-4"
          >
            <div className="flex items-center space-x-2 mb-3">
              <ExclamationTriangleIcon className="h-5 w-5 text-orange-400" />
              <span className="text-sm font-medium text-orange-400">Alert</span>
            </div>
            <p className="text-sm text-gray-300">
              Emergency department utilization approaching critical threshold. Consider activating surge protocol.
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  )
}

export default Analytics
