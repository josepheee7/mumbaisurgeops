import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import {
  CalendarIcon,
  CloudArrowUpIcon,
  TrashIcon,
  PlayIcon,
  DocumentArrowDownIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ClockIcon,
  MapPinIcon,
  SparklesIcon,
  FireIcon,
  StarIcon
} from '@heroicons/react/24/outline'
import { apiService } from '../services/api'
import LoadingSpinner from '../components/LoadingSpinner'
import toast from 'react-hot-toast'

interface Event {
  id: number
  name: string
  ward: string
  start: string
  end: string
  intensity: number
}

const EventsManagement: React.FC = () => {
  const [csvContent, setCsvContent] = useState('')
  const [selectedWard, setSelectedWard] = useState<string>('')
  const [showUploadModal, setShowUploadModal] = useState(false)
  const [scenarioMode, setScenarioMode] = useState<'normal' | 'festival'>('normal')
  
  const queryClient = useQueryClient()

  // Fetch events
  const { data: events = [], isLoading, refetch } = useQuery(
    ['events', selectedWard],
    () => apiService.getEvents(selectedWard || undefined),
    { refetchInterval: 30000 }
  )

  // Upload events mutation
  const uploadMutation = useMutation(
    (content: string) => apiService.uploadEvents(content),
    {
      onSuccess: (data) => {
        toast.success(`Successfully uploaded ${data.events_written} events`)
        setCsvContent('')
        setShowUploadModal(false)
        refetch()
      },
      onError: (error: any) => {
        toast.error(`Upload failed: ${error.message}`)
      }
    }
  )

  // Clear events mutation
  const clearMutation = useMutation(
    (ward?: string) => apiService.clearEvents(ward),
    {
      onSuccess: (data) => {
        toast.success(`Cleared ${data.events_deleted} events`)
        refetch()
      },
      onError: (error: any) => {
        toast.error(`Clear failed: ${error.message}`)
      }
    }
  )

  // Sample Mumbai festival data
  const sampleFestivalData = `name,start,end,intensity,wards
Ganesh Chaturthi Procession,2024-09-07T06:00:00,2024-09-17T22:00:00,0.8,Ward-A|Ward-B
Navratri Festival,2024-10-03T18:00:00,2024-10-12T23:00:00,0.7,Ward-B|Ward-C
Diwali Celebrations,2024-11-01T18:00:00,2024-11-05T02:00:00,0.9,Ward-A|Ward-B|Ward-C
Gudi Padwa,2024-04-09T06:00:00,2024-04-09T23:00:00,0.6,Ward-A|Ward-C
Kala Ghoda Arts Festival,2024-02-03T10:00:00,2024-02-11T22:00:00,0.5,Ward-A
Mumbai Marathon,2024-01-21T05:00:00,2024-01-21T12:00:00,0.7,Ward-A|Ward-B|Ward-C
Mahashivratri,2024-03-08T18:00:00,2024-03-09T06:00:00,0.6,Ward-B|Ward-C`

  const loadSampleData = () => {
    setCsvContent(sampleFestivalData)
    setShowUploadModal(true)
  }

  const getIntensityColor = (intensity: number) => {
    if (intensity >= 0.8) return 'text-red-400 bg-red-100/10'
    if (intensity >= 0.6) return 'text-orange-400 bg-orange-100/10'
    return 'text-yellow-400 bg-yellow-100/10'
  }

  const getIntensityIcon = (intensity: number) => {
    if (intensity >= 0.8) return FireIcon
    if (intensity >= 0.6) return SparklesIcon
    return StarIcon
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const exportEventsCSV = () => {
    if (events.length === 0) {
      toast.error('No events to export')
      return
    }

    const csvHeader = 'name,start,end,intensity,ward\n'
    const csvRows = events.map(event => 
      `"${event.name}","${event.start}","${event.end}",${event.intensity},"${event.ward}"`
    ).join('\n')
    
    const csvContent = csvHeader + csvRows
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `mumbai-events-${new Date().toISOString().split('T')[0]}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)
    
    toast.success('Events exported successfully')
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl flex items-center">
            <CalendarIcon className="mr-3 h-8 w-8 text-blue-400" />
            Mumbai Events Management
          </h1>
          <p className="mt-2 text-gray-300">
            Manage festival and event data that impacts hospital surge patterns
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <select
            value={selectedWard}
            onChange={(e) => setSelectedWard(e.target.value)}
            className="rounded-lg bg-white/10 border-white/20 text-white focus:ring-primary-500"
          >
            <option value="">All Wards</option>
            <option value="Ward-A">Ward-A (South Mumbai)</option>
            <option value="Ward-B">Ward-B (Central Mumbai)</option>
            <option value="Ward-C">Ward-C (North Mumbai)</option>
          </select>
          
          <button
            onClick={loadSampleData}
            className="inline-flex items-center rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700"
          >
            <SparklesIcon className="mr-2 h-4 w-4" />
            Load Mumbai Festivals
          </button>
          
          <button
            onClick={() => setShowUploadModal(true)}
            className="inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            <CloudArrowUpIcon className="mr-2 h-4 w-4" />
            Upload Events
          </button>
        </div>
      </div>

      {/* Scenario Toggle */}
      <div className="glass-effect rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-white">Scenario Analysis</h3>
          <div className="flex items-center space-x-4">
            <button
              onClick={() => setScenarioMode('normal')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                scenarioMode === 'normal'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white/10 text-gray-300 hover:bg-white/20'
              }`}
            >
              Normal Operations
            </button>
            <button
              onClick={() => setScenarioMode('festival')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                scenarioMode === 'festival'
                  ? 'bg-purple-600 text-white'
                  : 'bg-white/10 text-gray-300 hover:bg-white/20'
              }`}
            >
              Festival Impact
            </button>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white/5 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Active Events</p>
                <p className="text-2xl font-bold text-white">{events.length}</p>
              </div>
              <CalendarIcon className="h-8 w-8 text-blue-400" />
            </div>
          </div>
          
          <div className="bg-white/5 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">High Intensity</p>
                <p className="text-2xl font-bold text-red-400">
                  {events.filter(e => e.intensity >= 0.8).length}
                </p>
              </div>
              <FireIcon className="h-8 w-8 text-red-400" />
            </div>
          </div>
          
          <div className="bg-white/5 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Affected Wards</p>
                <p className="text-2xl font-bold text-green-400">
                  {new Set(events.map(e => e.ward)).size}
                </p>
              </div>
              <MapPinIcon className="h-8 w-8 text-green-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Events List */}
      <div className="glass-effect rounded-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-medium text-white">Event Timeline</h3>
          <div className="flex items-center space-x-2">
            <button
              onClick={exportEventsCSV}
              disabled={events.length === 0}
              className="inline-flex items-center rounded-lg bg-green-600 px-3 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <DocumentArrowDownIcon className="mr-2 h-4 w-4" />
              Export CSV
            </button>
            
            <button
              onClick={() => clearMutation.mutate(selectedWard || undefined)}
              disabled={events.length === 0 || clearMutation.isLoading}
              className="inline-flex items-center rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <TrashIcon className="mr-2 h-4 w-4" />
              Clear {selectedWard ? selectedWard : 'All'}
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <LoadingSpinner />
          </div>
        ) : events.length === 0 ? (
          <div className="text-center py-12">
            <CalendarIcon className="mx-auto h-12 w-12 text-gray-500 opacity-50" />
            <h3 className="mt-2 text-sm font-medium text-gray-300">No events found</h3>
            <p className="mt-1 text-sm text-gray-500">
              Upload CSV data or load sample Mumbai festivals to get started.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {events.map((event, index) => {
              const IntensityIcon = getIntensityIcon(event.intensity)
              return (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white/5 rounded-lg p-4 hover:bg-white/10 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className={`p-2 rounded-lg ${getIntensityColor(event.intensity)}`}>
                        <IntensityIcon className="h-5 w-5" />
                      </div>
                      
                      <div>
                        <h4 className="font-medium text-white">{event.name}</h4>
                        <div className="flex items-center space-x-4 mt-1 text-sm text-gray-400">
                          <span className="flex items-center">
                            <ClockIcon className="mr-1 h-4 w-4" />
                            {formatDate(event.start)} - {formatDate(event.end)}
                          </span>
                          <span className="flex items-center">
                            <MapPinIcon className="mr-1 h-4 w-4" />
                            {event.ward}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getIntensityColor(event.intensity)}`}>
                        Intensity: {(event.intensity * 100).toFixed(0)}%
                      </div>
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>
        )}
      </div>

      {/* Upload Modal */}
      <AnimatePresence>
        {showUploadModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
            onClick={() => setShowUploadModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-effect rounded-lg p-6 w-full max-w-2xl mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-white">Upload Events CSV</h3>
                <button
                  onClick={() => setShowUploadModal(false)}
                  className="text-gray-400 hover:text-white"
                >
                  ×
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    CSV Format: name,start,end,intensity,wards
                  </label>
                  <textarea
                    value={csvContent}
                    onChange={(e) => setCsvContent(e.target.value)}
                    placeholder="name,start,end,intensity,wards&#10;Ganesh Chaturthi,2024-09-07T06:00:00,2024-09-17T22:00:00,0.8,Ward-A|Ward-B"
                    className="w-full h-40 px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-400">
                    <p>• Use ISO format for dates (YYYY-MM-DDTHH:mm:ss)</p>
                    <p>• Intensity: 0.0 to 1.0 (0.8+ = high impact)</p>
                    <p>• Wards: Use | to separate multiple wards</p>
                  </div>
                  
                  <div className="flex space-x-3">
                    <button
                      onClick={() => setShowUploadModal(false)}
                      className="px-4 py-2 text-sm font-medium text-gray-300 hover:text-white"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => uploadMutation.mutate(csvContent)}
                      disabled={!csvContent.trim() || uploadMutation.isLoading}
                      className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {uploadMutation.isLoading ? (
                        <>
                          <LoadingSpinner />
                          Uploading...
                        </>
                      ) : (
                        <>
                          <CloudArrowUpIcon className="mr-2 h-4 w-4" />
                          Upload Events
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default EventsManagement
