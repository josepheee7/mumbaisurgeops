import React from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart,
  ReferenceLine
} from 'recharts'
import { format, parseISO } from 'date-fns'
import { Forecast } from '../services/api'

interface SurgeChartProps {
  data: Forecast[]
}

const SurgeChart: React.FC<SurgeChartProps> = ({ data }) => {
  // Transform data for recharts
  const chartData = data.map(forecast => ({
    ...forecast,
    timestamp: parseISO(forecast.ts),
    formattedTime: format(parseISO(forecast.ts), 'MMM dd HH:mm'),
    Emergency: forecast.department === 'Emergency' ? forecast.demand : null,
    General: forecast.department === 'General' ? forecast.demand : null,
    Pediatrics: forecast.department === 'Pediatrics' ? forecast.demand : null,
  }))

  // Group by time and aggregate departments
  const timeGroups: { [key: string]: any } = {}
  
  chartData.forEach(item => {
    const timeKey = item.formattedTime
    if (!timeGroups[timeKey]) {
      timeGroups[timeKey] = {
        time: item.formattedTime,
        timestamp: item.timestamp,
        Emergency: 0,
        General: 0,
        Pediatrics: 0,
        total: 0
      }
    }
    
    if (item.department === 'Emergency' && item.Emergency) {
      timeGroups[timeKey].Emergency = item.Emergency
    } else if (item.department === 'General' && item.General) {
      timeGroups[timeKey].General = item.General
    } else if (item.department === 'Pediatrics' && item.Pediatrics) {
      timeGroups[timeKey].Pediatrics = item.Pediatrics
    }
    
    timeGroups[timeKey].total = timeGroups[timeKey].Emergency + timeGroups[timeKey].General + timeGroups[timeKey].Pediatrics
  })

  const aggregatedData = Object.values(timeGroups).sort((a: any, b: any) => 
    a.timestamp.getTime() - b.timestamp.getTime()
  )

  const maxDemand = Math.max(...aggregatedData.map((d: any) => d.total))
  const warningThreshold = maxDemand * 0.8

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const total = payload.reduce((sum: number, entry: any) => sum + (entry.value || 0), 0)
      return (
        <div className="rounded-lg bg-gray-900/95 p-3 shadow-lg border border-gray-700">
          <p className="text-white font-medium">{label}</p>
          <div className="mt-2 space-y-1">
            {payload.map((entry: any, index: number) => (
              <p key={index} style={{ color: entry.color }} className="text-sm">
                {entry.dataKey}: {entry.value || 0}
              </p>
            ))}
            <div className="border-t border-gray-600 pt-1">
              <p className="text-white text-sm font-medium">Total: {total}</p>
            </div>
          </div>
        </div>
      )
    }
    return null
  }

  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={aggregatedData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="emergencyGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8} />
              <stop offset="95%" stopColor="#ef4444" stopOpacity={0.1} />
            </linearGradient>
            <linearGradient id="generalGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1} />
            </linearGradient>
            <linearGradient id="pediatricsGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
              <stop offset="95%" stopColor="#10b981" stopOpacity={0.1} />
            </linearGradient>
          </defs>
          
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.5} />
          
          <XAxis 
            dataKey="time" 
            stroke="#9ca3af"
            fontSize={12}
            tick={{ fill: '#9ca3af' }}
            interval="preserveStartEnd"
          />
          
          <YAxis 
            stroke="#9ca3af"
            fontSize={12}
            tick={{ fill: '#9ca3af' }}
          />
          
          <Tooltip content={<CustomTooltip />} />
          
          <Legend 
            wrapperStyle={{ paddingTop: '20px' }}
            iconType="rect"
          />
          
          {/* Warning threshold line */}
          <ReferenceLine 
            y={warningThreshold} 
            stroke="#f59e0b" 
            strokeDasharray="5 5" 
            label={{ value: "High Load Threshold", position: "insideTopRight" }}
          />
          
          <Area
            type="monotone"
            dataKey="Emergency"
            stackId="1"
            stroke="#ef4444"
            fill="url(#emergencyGradient)"
            strokeWidth={2}
          />
          
          <Area
            type="monotone"
            dataKey="General"
            stackId="1"
            stroke="#3b82f6"
            fill="url(#generalGradient)"
            strokeWidth={2}
          />
          
          <Area
            type="monotone"
            dataKey="Pediatrics"
            stackId="1"
            stroke="#10b981"
            fill="url(#pediatricsGradient)"
            strokeWidth={2}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

export default SurgeChart