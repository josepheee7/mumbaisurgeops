import React from 'react'
import { motion } from 'framer-motion'
import { 
  CheckCircleIcon, 
  PlayIcon, 
  PauseIcon, 
  EyeIcon 
} from '@heroicons/react/24/solid'

interface AgentStatusCardProps {
  name: string
  status: 'active' | 'idle' | 'monitoring' | 'error'
  lastAction: string
  confidence: number
  delay?: number
}

const AgentStatusCard: React.FC<AgentStatusCardProps> = ({
  name,
  status,
  lastAction,
  confidence,
  delay = 0
}) => {
  const getStatusConfig = () => {
    switch (status) {
      case 'active':
        return {
          icon: PlayIcon,
          color: 'text-green-400',
          bgColor: 'bg-green-400/10',
          borderColor: 'border-green-400/30',
          pulse: true
        }
      case 'monitoring':
        return {
          icon: EyeIcon,
          color: 'text-blue-400',
          bgColor: 'bg-blue-400/10',
          borderColor: 'border-blue-400/30',
          pulse: true
        }
      case 'error':
        return {
          icon: CheckCircleIcon,
          color: 'text-red-400',
          bgColor: 'bg-red-400/10',
          borderColor: 'border-red-400/30',
          pulse: false
        }
      default:
        return {
          icon: PauseIcon,
          color: 'text-gray-400',
          bgColor: 'bg-gray-400/10',
          borderColor: 'border-gray-400/30',
          pulse: false
        }
    }
  }

  const config = getStatusConfig()
  const StatusIcon = config.icon

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.3 }}
      className={`relative overflow-hidden rounded-lg border ${config.borderColor} ${config.bgColor} p-4 transition-all duration-200 hover:bg-white/5`}
    >
      {config.pulse && (
        <motion.div
          className="pointer-events-none absolute inset-0 rounded-lg bg-gradient-to-r from-blue-600/20 to-purple-600/20"
          animate={{
            opacity: [0.5, 0.8, 0.5],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      )}
      
      <div className="relative flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className={`rounded-full p-2 ${config.bgColor}`}>
            <StatusIcon className={`h-5 w-5 ${config.color}`} />
          </div>
          <div className="min-w-0">
            <h4 className="text-sm font-medium text-white truncate">{name}</h4>
            <p className="text-xs text-gray-400 break-words">{lastAction}</p>
          </div>
        </div>
        
        <div className="text-right">
          <div className="flex items-center space-x-2">
            <div className={`h-2 w-2 rounded-full ${
              status === 'active' ? 'bg-green-400 animate-pulse' :
              status === 'monitoring' ? 'bg-blue-400 animate-pulse' :
              status === 'error' ? 'bg-red-400' :
              'bg-gray-400'
            }`}></div>
            <span className="text-xs text-gray-300 capitalize">{status}</span>
          </div>
          <div className="mt-1 text-xs text-gray-400">
            {confidence}% confidence
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default AgentStatusCard