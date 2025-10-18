import React, { useState } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import {
  Cog6ToothIcon,
  ServerIcon,
  BellIcon,
  ShieldCheckIcon,
  GlobeAltIcon,
  ClockIcon,
  CircleStackIcon,
  CpuChipIcon,
  EyeIcon,
  UserGroupIcon,
  CheckIcon,
  XMarkIcon,
  InformationCircleIcon,
  ExclamationTriangleIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline'

interface SettingSection {
  id: string
  name: string
  icon: React.ElementType
  description: string
}

interface ConfigItem {
  key: string
  label: string
  type: 'toggle' | 'select' | 'number' | 'text' | 'range'
  value: any
  options?: string[]
  min?: number
  max?: number
  unit?: string
  description?: string
}

const Settings: React.FC = () => {
  const [activeSection, setActiveSection] = useState('system')
  const [hasChanges, setHasChanges] = useState(false)
  const [config, setConfig] = useState({
    system: {
      'auto-refresh': true,
      'refresh-interval': 30,
      'max-concurrent-agents': 5,
      'pipeline-timeout': 300,
      'log-level': 'info',
      'enable-debug': false
    },
    notifications: {
      'surge-alerts': true,
      'capacity-warnings': true,
      'agent-failures': true,
      'data-quality-issues': false,
      'notification-sound': true,
      'email-notifications': false
    },
    predictions: {
      'forecast-horizon': 72,
      'confidence-threshold': 0.85,
      'enable-weather-factors': true,
      'enable-event-factors': true,
      'aqi-weight': 0.3,
      'rainfall-weight': 0.25,
      'temperature-weight': 0.15,
      'event-weight': 0.3
    },
    agents: {
      'llama-model': 'qwen2.5:7b',
      'max-steps': 8,
      'temperature': 0.7,
      'enable-safety-checks': true,
      'multilingual-support': true,
      'default-languages': ['en', 'hi', 'mr']
    },
    data: {
      'retention-days': 365,
      'backup-enabled': true,
      'backup-frequency': 'daily',
      'compression-enabled': true,
      'sync-external-apis': true,
      'api-timeout': 30
    }
  })

  const sections: SettingSection[] = [
    {
      id: 'system',
      name: 'System Configuration',
      icon: Cog6ToothIcon,
      description: 'Core system settings and performance parameters'
    },
    {
      id: 'notifications',
      name: 'Notifications',
      icon: BellIcon,
      description: 'Alert preferences and notification settings'
    },
    {
      id: 'predictions',
      name: 'Prediction Models',
      icon: CpuChipIcon,
      description: 'AI model parameters and forecasting weights'
    },
    {
      id: 'agents',
      name: 'AI Agents',
      icon: UserGroupIcon,
      description: 'Multi-agent orchestration and LLM configuration'
    },
    {
      id: 'data',
      name: 'Data Management',
      icon: CircleStackIcon,
      description: 'Data retention, backup, and sync settings'
    }
  ]

  const getConfigItems = (sectionId: string): ConfigItem[] => {
    switch (sectionId) {
      case 'system':
        return [
          {
            key: 'auto-refresh',
            label: 'Auto-refresh Dashboard',
            type: 'toggle',
            value: config.system['auto-refresh'],
            description: 'Automatically refresh dashboard data'
          },
          {
            key: 'refresh-interval',
            label: 'Refresh Interval',
            type: 'number',
            value: config.system['refresh-interval'],
            unit: 'seconds',
            description: 'How often to refresh data automatically'
          },
          {
            key: 'max-concurrent-agents',
            label: 'Max Concurrent Agents',
            type: 'range',
            value: config.system['max-concurrent-agents'],
            min: 1,
            max: 10,
            description: 'Maximum number of agents running simultaneously'
          },
          {
            key: 'pipeline-timeout',
            label: 'Pipeline Timeout',
            type: 'number',
            value: config.system['pipeline-timeout'],
            unit: 'seconds',
            description: 'Maximum time for pipeline execution'
          },
          {
            key: 'log-level',
            label: 'Log Level',
            type: 'select',
            value: config.system['log-level'],
            options: ['debug', 'info', 'warning', 'error'],
            description: 'System logging verbosity level'
          },
          {
            key: 'enable-debug',
            label: 'Enable Debug Mode',
            type: 'toggle',
            value: config.system['enable-debug'],
            description: 'Show additional debug information'
          }
        ]
      
      case 'notifications':
        return [
          {
            key: 'surge-alerts',
            label: 'Surge Alerts',
            type: 'toggle',
            value: config.notifications['surge-alerts'],
            description: 'Get notified when surge conditions are detected'
          },
          {
            key: 'capacity-warnings',
            label: 'Capacity Warnings',
            type: 'toggle',
            value: config.notifications['capacity-warnings'],
            description: 'Warnings when hospital capacity exceeds thresholds'
          },
          {
            key: 'agent-failures',
            label: 'Agent Failure Alerts',
            type: 'toggle',
            value: config.notifications['agent-failures'],
            description: 'Notifications when AI agents fail to execute'
          },
          {
            key: 'data-quality-issues',
            label: 'Data Quality Issues',
            type: 'toggle',
            value: config.notifications['data-quality-issues'],
            description: 'Alerts for data quality and ingestion problems'
          },
          {
            key: 'notification-sound',
            label: 'Sound Notifications',
            type: 'toggle',
            value: config.notifications['notification-sound'],
            description: 'Play sound for critical alerts'
          },
          {
            key: 'email-notifications',
            label: 'Email Notifications',
            type: 'toggle',
            value: config.notifications['email-notifications'],
            description: 'Send notifications via email'
          }
        ]
      
      case 'predictions':
        return [
          {
            key: 'forecast-horizon',
            label: 'Forecast Horizon',
            type: 'number',
            value: config.predictions['forecast-horizon'],
            unit: 'hours',
            description: 'How far into the future to make predictions'
          },
          {
            key: 'confidence-threshold',
            label: 'Confidence Threshold',
            type: 'range',
            value: config.predictions['confidence-threshold'],
            min: 0.5,
            max: 0.99,
            description: 'Minimum confidence level for predictions'
          },
          {
            key: 'enable-weather-factors',
            label: 'Weather Factors',
            type: 'toggle',
            value: config.predictions['enable-weather-factors'],
            description: 'Include weather data in predictions'
          },
          {
            key: 'enable-event-factors',
            label: 'Event Factors',
            type: 'toggle',
            value: config.predictions['enable-event-factors'],
            description: 'Include festival/event data in predictions'
          },
          {
            key: 'aqi-weight',
            label: 'AQI Weight',
            type: 'range',
            value: config.predictions['aqi-weight'],
            min: 0,
            max: 1,
            description: 'Influence of air quality on predictions'
          },
          {
            key: 'rainfall-weight',
            label: 'Rainfall Weight',
            type: 'range',
            value: config.predictions['rainfall-weight'],
            min: 0,
            max: 1,
            description: 'Influence of rainfall on predictions'
          }
        ]
      
      case 'agents':
        return [
          {
            key: 'llama-model',
            label: 'LLM Model',
            type: 'select',
            value: config.agents['llama-model'],
            options: ['qwen2.5:7b', 'llama3.1:8b', 'mistral:7b', 'codellama:7b'],
            description: 'Language model for AI agents'
          },
          {
            key: 'max-steps',
            label: 'Max Agent Steps',
            type: 'range',
            value: config.agents['max-steps'],
            min: 3,
            max: 15,
            description: 'Maximum steps for agent reasoning'
          },
          {
            key: 'temperature',
            label: 'Model Temperature',
            type: 'range',
            value: config.agents['temperature'],
            min: 0.1,
            max: 1.0,
            description: 'Creativity vs consistency in agent responses'
          },
          {
            key: 'enable-safety-checks',
            label: 'Safety Checks',
            type: 'toggle',
            value: config.agents['enable-safety-checks'],
            description: 'Enable content safety validation'
          },
          {
            key: 'multilingual-support',
            label: 'Multilingual Support',
            type: 'toggle',
            value: config.agents['multilingual-support'],
            description: 'Enable multiple language support'
          }
        ]
      
      case 'data':
        return [
          {
            key: 'retention-days',
            label: 'Data Retention',
            type: 'number',
            value: config.data['retention-days'],
            unit: 'days',
            description: 'How long to keep historical data'
          },
          {
            key: 'backup-enabled',
            label: 'Enable Backups',
            type: 'toggle',
            value: config.data['backup-enabled'],
            description: 'Automatically backup system data'
          },
          {
            key: 'backup-frequency',
            label: 'Backup Frequency',
            type: 'select',
            value: config.data['backup-frequency'],
            options: ['hourly', 'daily', 'weekly'],
            description: 'How often to create backups'
          },
          {
            key: 'compression-enabled',
            label: 'Data Compression',
            type: 'toggle',
            value: config.data['compression-enabled'],
            description: 'Compress stored data to save space'
          },
          {
            key: 'sync-external-apis',
            label: 'Sync External APIs',
            type: 'toggle',
            value: config.data['sync-external-apis'],
            description: 'Automatically sync with external data sources'
          },
          {
            key: 'api-timeout',
            label: 'API Timeout',
            type: 'number',
            value: config.data['api-timeout'],
            unit: 'seconds',
            description: 'Timeout for external API calls'
          }
        ]
      
      default:
        return []
    }
  }

  const handleConfigChange = (sectionId: string, key: string, value: any) => {
    setConfig(prev => ({
      ...prev,
      [sectionId]: {
        ...prev[sectionId as keyof typeof prev],
        [key]: value
      }
    }))
    setHasChanges(true)
  }

  const handleSaveChanges = () => {
    // Simulate saving configuration
    toast.success('Configuration saved successfully!')
    setHasChanges(false)
  }

  const handleResetDefaults = () => {
    toast.success('Settings reset to defaults')
    setHasChanges(false)
  }

  const renderConfigItem = (item: ConfigItem) => {
    const sectionId = activeSection
    
    switch (item.type) {
      case 'toggle':
        return (
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <label className="text-sm font-medium text-white">{item.label}</label>
              {item.description && (
                <p className="text-xs text-gray-400 mt-1">{item.description}</p>
              )}
            </div>
            <button
              onClick={() => handleConfigChange(sectionId, item.key, !item.value)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                item.value ? 'bg-blue-600' : 'bg-gray-600'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  item.value ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        )
      
      case 'select':
        return (
          <div>
            <label className="block text-sm font-medium text-white mb-2">{item.label}</label>
            {item.description && (
              <p className="text-xs text-gray-400 mb-3">{item.description}</p>
            )}
            <select
              value={item.value}
              onChange={(e) => handleConfigChange(sectionId, item.key, e.target.value)}
              className="w-full rounded-lg bg-white/10 border-white/20 text-white focus:ring-primary-500"
            >
              {item.options?.map(option => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </div>
        )
      
      case 'number':
        return (
          <div>
            <label className="block text-sm font-medium text-white mb-2">{item.label}</label>
            {item.description && (
              <p className="text-xs text-gray-400 mb-3">{item.description}</p>
            )}
            <div className="flex items-center space-x-2">
              <input
                type="number"
                value={item.value}
                onChange={(e) => handleConfigChange(sectionId, item.key, parseInt(e.target.value))}
                className="flex-1 rounded-lg bg-white/10 border-white/20 text-white focus:ring-primary-500"
              />
              {item.unit && (
                <span className="text-sm text-gray-400">{item.unit}</span>
              )}
            </div>
          </div>
        )
      
      case 'range':
        return (
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-white">{item.label}</label>
              <span className="text-sm text-gray-300">{item.value}</span>
            </div>
            {item.description && (
              <p className="text-xs text-gray-400 mb-3">{item.description}</p>
            )}
            <input
              type="range"
              min={item.min}
              max={item.max}
              step={item.max && item.max <= 1 ? 0.01 : 1}
              value={item.value}
              onChange={(e) => handleConfigChange(sectionId, item.key, parseFloat(e.target.value))}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-400 mt-1">
              <span>{item.min}</span>
              <span>{item.max}</span>
            </div>
          </div>
        )
      
      default:
        return null
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            System Settings
          </h1>
          <p className="mt-2 text-gray-300">
            Configure SurgeOps Mumbai system parameters and preferences
          </p>
        </div>
        
        {hasChanges && (
          <div className="flex items-center space-x-3">
            <button
              onClick={handleResetDefaults}
              className="inline-flex items-center rounded-lg bg-gray-600 px-4 py-2 text-sm font-medium text-white hover:bg-gray-700"
            >
              <XMarkIcon className="mr-2 h-4 w-4" />
              Reset
            </button>
            <button
              onClick={handleSaveChanges}
              className="inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              <CheckIcon className="mr-2 h-4 w-4" />
              Save Changes
            </button>
          </div>
        )}
      </div>

      {/* Settings Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        {/* Navigation */}
        <div className="lg:col-span-1">
          <div className="glass-effect rounded-lg p-4">
            <nav className="space-y-2">
              {sections.map((section) => {
                const Icon = section.icon
                return (
                  <button
                    key={section.id}
                    onClick={() => setActiveSection(section.id)}
                    className={`w-full flex items-center space-x-3 px-3 py-2 text-left rounded-lg transition-colors ${
                      activeSection === section.id
                        ? 'bg-blue-600/20 text-blue-400 border border-blue-600/30'
                        : 'text-gray-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span className="text-sm font-medium">{section.name}</span>
                  </button>
                )
              })}
            </nav>
          </div>
        </div>

        {/* Configuration Panel */}
        <div className="lg:col-span-3">
          <div className="glass-effect rounded-lg p-6">
            <div className="mb-6">
              <h3 className="text-lg font-medium text-white">
                {sections.find(s => s.id === activeSection)?.name}
              </h3>
              <p className="text-sm text-gray-400 mt-1">
                {sections.find(s => s.id === activeSection)?.description}
              </p>
            </div>
            
            <div className="space-y-6">
              {getConfigItems(activeSection).map((item, index) => (
                <motion.div
                  key={item.key}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="p-4 bg-white/5 rounded-lg border border-white/10"
                >
                  {renderConfigItem(item)}
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* System Information */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="glass-effect rounded-lg p-6 text-center">
          <ServerIcon className="h-8 w-8 text-blue-400 mx-auto mb-2" />
          <h4 className="text-lg font-medium text-white">System Status</h4>
          <p className="text-2xl font-bold text-green-400">Operational</p>
          <p className="text-sm text-gray-400">All services running</p>
        </div>
        
        <div className="glass-effect rounded-lg p-6 text-center">
          <CircleStackIcon className="h-8 w-8 text-purple-400 mx-auto mb-2" />
          <h4 className="text-lg font-medium text-white">Database</h4>
          <p className="text-2xl font-bold text-purple-400">12.4GB</p>
          <p className="text-sm text-gray-400">Storage used</p>
        </div>
        
        <div className="glass-effect rounded-lg p-6 text-center">
          <ClockIcon className="h-8 w-8 text-orange-400 mx-auto mb-2" />
          <h4 className="text-lg font-medium text-white">Uptime</h4>
          <p className="text-2xl font-bold text-orange-400">7d 12h</p>
          <p className="text-sm text-gray-400">Since last restart</p>
        </div>
      </div>
    </div>
  )
}

export default Settings
