import React from 'react'
import { motion } from 'framer-motion'
import { ArrowUpIcon, ArrowDownIcon, MinusIcon } from '@heroicons/react/24/solid'

interface MetricsCardProps {
  title: string
  value: string
  change: string
  icon: React.ElementType
  trend: 'up' | 'down' | 'neutral'
  loading?: boolean
}

const MetricsCard: React.FC<MetricsCardProps> = ({
  title,
  value,
  change,
  icon: Icon,
  trend,
  loading = false
}) => {
  const getTrendColor = () => {
    switch (trend) {
      case 'up':
        return 'text-green-400'
      case 'down':
        return 'text-red-400'
      default:
        return 'text-gray-400'
    }
  }

  const getTrendIcon = () => {
    switch (trend) {
      case 'up':
        return ArrowUpIcon
      case 'down':
        return ArrowDownIcon
      default:
        return MinusIcon
    }
  }

  const TrendIcon = getTrendIcon()

  if (loading) {
    return (
      <div className="glass-effect rounded-lg p-6">
        <div className="animate-shimmer h-16 w-full rounded"></div>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      className="glass-effect rounded-lg p-6 transition-all duration-200 hover:bg-white/20"
    >
      <div className="flex items-center">
        <div className="flex-shrink-0">
          <Icon className="h-8 w-8 text-white/80" />
        </div>
        <div className="ml-5 w-0 flex-1">
          <dl>
            <dt className="text-sm font-medium text-gray-300 truncate">{title}</dt>
            <dd>
              <div className="text-2xl font-bold text-white">{value}</div>
            </dd>
          </dl>
        </div>
      </div>
      <div className="mt-4 flex items-center">
        <TrendIcon className={`h-4 w-4 ${getTrendColor()}`} />
        <span className={`ml-2 text-sm ${getTrendColor()}`}>
          {change}
        </span>
      </div>
    </motion.div>
  )
}

export default MetricsCard