import React, { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useQuery } from 'react-query'
import {
  BuildingOffice2Icon,
  MapPinIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ChartBarIcon,
  UserGroupIcon,
  ClockIcon,
  EyeIcon,
  AdjustmentsHorizontalIcon,
  CloudIcon,
  SunIcon,
  BeakerIcon,
  ShieldCheckIcon,
  CpuChipIcon,
  ArrowPathIcon,
  InformationCircleIcon,
  CalendarIcon,
  SignalIcon,
  BoltIcon,
  RadioIcon
} from '@heroicons/react/24/outline'
import { apiService } from '../services/api'
import LoadingSpinner from '../components/LoadingSpinner'

interface HospitalLocation {
  id: string
  name: string
  ward: string
  lat: number
  lng: number
  type: 'primary' | 'secondary' | 'tertiary'
  capacity: number
  current_load: number
  predicted_surge: number
  departments: string[]
  status: 'normal' | 'warning' | 'critical'
  contact: {
    phone: string
    emergency: string
  }
  resources: {
    beds_available: number
    icu_beds: number
    ventilators: number
    staff_on_duty: number
  }
}

interface LayerConfig {
  id: string
  name: string
  enabled: boolean
  color: string
  icon: React.ElementType
}

interface AQIStation {
  id: string
  name: string
  ward: string
  lat: number
  lng: number
  aqi: number
  category: string
  lastUpdated: string
}

interface EventLocation {
  id: string
  name: string
  type: 'festival' | 'emergency' | 'maintenance'
  ward: string
  lat: number
  lng: number
  intensity: number
  startTime: string
  endTime: string
  description: string
}

const MumbaiMap: React.FC = () => {
  const [selectedHospital, setSelectedHospital] = useState<string | null>(null)
  const [selectedWard, setSelectedWard] = useState<string | null>(null)
  const [mapStyle, setMapStyle] = useState('satellite')
  const [layers, setLayers] = useState<LayerConfig[]>([
    { id: 'hospitals', name: 'Hospitals', enabled: true, color: '#3b82f6', icon: BuildingOffice2Icon },
    { id: 'surge', name: 'Surge Predictions', enabled: true, color: '#ef4444', icon: ChartBarIcon },
    { id: 'capacity', name: 'Bed Capacity', enabled: true, color: '#10b981', icon: UserGroupIcon },
    { id: 'aqi', name: 'AQI Zones', enabled: true, color: '#f59e0b', icon: CloudIcon },
    { id: 'events', name: 'Active Events', enabled: true, color: '#8b5cf6', icon: CalendarIcon },
    { id: 'wards', name: 'Ward Boundaries', enabled: true, color: '#6b7280', icon: MapPinIcon }
  ])
  
  const [realTimeData, setRealTimeData] = useState({
    totalCapacity: 0,
    currentLoad: 0,
    predictedSurge: 0,
    criticalHospitals: 0
  })

  const mapRef = useRef<HTMLDivElement>(null)
  const [mapLoaded, setMapLoaded] = useState(false)

  // Enhanced hospital data for Mumbai
  const hospitals: HospitalLocation[] = [
    {
      id: 'kbh-ward-a',
      name: 'King Edward Memorial Hospital',
      ward: 'Ward-A',
      lat: 18.9900,
      lng: 72.8310,
      type: 'tertiary',
      capacity: 800,
      current_load: 685,
      predicted_surge: 125,
      departments: ['Emergency', 'General', 'Pediatrics', 'ICU', 'Trauma', 'Cardiology'],
      status: 'warning',
      contact: { phone: '+91-22-2413-7000', emergency: '+91-22-2413-7911' },
      resources: { beds_available: 115, icu_beds: 45, ventilators: 28, staff_on_duty: 245 }
    },
    {
      id: 'jj-ward-b',
      name: 'JJ Hospital',
      ward: 'Ward-B',
      lat: 18.9587,
      lng: 72.8348,
      type: 'tertiary',
      capacity: 650,
      current_load: 580,
      predicted_surge: 95,
      departments: ['Emergency', 'General', 'Orthopedics', 'Neurology'],
      status: 'warning',
      contact: { phone: '+91-22-2373-5555', emergency: '+91-22-2373-5911' },
      resources: { beds_available: 70, icu_beds: 32, ventilators: 18, staff_on_duty: 198 }
    },
    {
      id: 'sion-ward-c',
      name: 'Sion Hospital',
      ward: 'Ward-C',
      lat: 19.0458,
      lng: 72.8636,
      type: 'tertiary',
      capacity: 750,
      current_load: 720,
      predicted_surge: 145,
      departments: ['Emergency', 'General', 'Pediatrics', 'Trauma', 'Burns'],
      status: 'critical',
      contact: { phone: '+91-22-2407-6666', emergency: '+91-22-2407-6911' },
      resources: { beds_available: 30, icu_beds: 12, ventilators: 8, staff_on_duty: 285 }
    },
    {
      id: 'breach-candy',
      name: 'Breach Candy Hospital',
      ward: 'Ward-B',
      lat: 19.0176,
      lng: 72.8062,
      type: 'secondary',
      capacity: 400,
      current_load: 298,
      predicted_surge: 45,
      departments: ['Emergency', 'General', 'Cardiology', 'Oncology'],
      status: 'normal',
      contact: { phone: '+91-22-2367-1888', emergency: '+91-22-2367-1911' },
      resources: { beds_available: 102, icu_beds: 24, ventilators: 15, staff_on_duty: 156 }
    },
    {
      id: 'tata-memorial',
      name: 'Tata Memorial Hospital',
      ward: 'Ward-B',
      lat: 19.0074,
      lng: 72.8579,
      type: 'primary',
      capacity: 500,
      current_load: 425,
      predicted_surge: 65,
      departments: ['Emergency', 'Oncology', 'Radiation', 'Surgery'],
      status: 'normal',
      contact: { phone: '+91-22-2417-7000', emergency: '+91-22-2417-7911' },
      resources: { beds_available: 75, icu_beds: 28, ventilators: 20, staff_on_duty: 198 }
    },
    {
      id: 'ltmg-ward-a',
      name: 'LTMG Hospital',
      ward: 'Ward-A',
      lat: 19.0760,
      lng: 72.8777,
      type: 'tertiary',
      capacity: 600,
      current_load: 520,
      predicted_surge: 85,
      departments: ['Emergency', 'General', 'Pediatrics', 'Maternity'],
      status: 'warning',
      contact: { phone: '+91-22-2656-7777', emergency: '+91-22-2656-7911' },
      resources: { beds_available: 80, icu_beds: 35, ventilators: 22, staff_on_duty: 215 }
    }
  ]

  // AQI monitoring stations
  const aqiStations: AQIStation[] = [
    { id: 'aqi-1', name: 'Colaba', ward: 'Ward-A', lat: 18.9067, lng: 72.8147, aqi: 156, category: 'Unhealthy', lastUpdated: '5 min ago' },
    { id: 'aqi-2', name: 'Worli', ward: 'Ward-B', lat: 19.0183, lng: 72.8198, aqi: 189, category: 'Unhealthy', lastUpdated: '3 min ago' },
    { id: 'aqi-3', name: 'Bandra Kurla', ward: 'Ward-C', lat: 19.0596, lng: 72.8656, aqi: 201, category: 'Very Unhealthy', lastUpdated: '2 min ago' },
    { id: 'aqi-4', name: 'Andheri', ward: 'Ward-C', lat: 19.1197, lng: 72.8464, aqi: 145, category: 'Unhealthy for Sensitive', lastUpdated: '7 min ago' }
  ]

  // Active events affecting hospital demand
  const activeEvents: EventLocation[] = [
    {
      id: 'ganesh-1',
      name: 'Ganesh Chaturthi Procession',
      type: 'festival',
      ward: 'Ward-B',
      lat: 19.0330,
      lng: 72.8570,
      intensity: 0.8,
      startTime: '2024-08-19T06:00:00',
      endTime: '2024-08-19T22:00:00',
      description: 'Large religious procession expected to increase emergency admissions'
    },
    {
      id: 'construction-1',
      name: 'Metro Construction Site',
      type: 'maintenance',
      ward: 'Ward-A',
      lat: 18.9850,
      lng: 72.8250,
      intensity: 0.4,
      startTime: '2024-08-15T00:00:00',
      endTime: '2024-08-25T23:59:59',
      description: 'Construction-related accidents and air quality concerns'
    }
  ]

  // Mumbai ward boundaries (simplified)
  const wardBoundaries = [
    { id: 'Ward-A', name: 'South Mumbai', color: '#3b82f6', hospitals: hospitals.filter(h => h.ward === 'Ward-A').length },
    { id: 'Ward-B', name: 'Central Mumbai', color: '#10b981', hospitals: hospitals.filter(h => h.ward === 'Ward-B').length },
    { id: 'Ward-C', name: 'North Mumbai', color: '#f59e0b', hospitals: hospitals.filter(h => h.ward === 'Ward-C').length }
  ]

  const { data: riskData } = useQuery(
    'risk-breakdown-map',
    () => apiService.getRiskBreakdown(),
    { refetchInterval: 30000 }
  )

  const getHospitalStatusColor = (status: string) => {
    switch (status) {
      case 'critical': return 'bg-red-500'
      case 'warning': return 'bg-yellow-500'
      default: return 'bg-green-500'
    }
  }

  const getCapacityUtilization = (hospital: HospitalLocation) => {
    return Math.round((hospital.current_load / hospital.capacity) * 100)
  }

  const toggleLayer = (layerId: string) => {
    setLayers(prev => prev.map(layer => 
      layer.id === layerId 
        ? { ...layer, enabled: !layer.enabled }
        : layer
    ))
  }

  const selectedHospitalData = hospitals.find(h => h.id === selectedHospital)

  // Simple map placeholder since MapLibre requires complex setup
  const MapPlaceholder = () => (
    <div className="relative w-full h-full bg-gradient-to-br from-blue-900 via-blue-800 to-blue-900 rounded-lg overflow-hidden">
      {/* Mumbai coastline simulation */}
      <svg className="absolute inset-0 w-full h-full opacity-30" viewBox="0 0 400 300">
        <path
          d="M50 250 Q150 200 200 150 T350 100 L350 300 L0 300 Z"
          fill="#1e3a8a"
          fillOpacity="0.3"
        />
        <path
          d="M0 200 Q100 180 150 160 T250 140 T350 120 L350 0 L0 0 Z"
          fill="#065f46"
          fillOpacity="0.2"
        />
      </svg>
      
      {/* Hospital markers */}
      {hospitals.map((hospital, index) => {
        const x = (hospital.lng - 72.8) * 2000 + 200
        const y = (19.1 - hospital.lat) * 3000 + 150
        
        return (
          <motion.div
            key={hospital.id}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.2 }}
            className={`absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer ${
              selectedHospital === hospital.id ? 'z-20' : 'z-10'
            }`}
            style={{ left: `${Math.min(Math.max(x, 20), 380)}px`, top: `${Math.min(Math.max(y, 20), 280)}px` }}
            onClick={() => setSelectedHospital(hospital.id)}
          >
            {/* Hospital marker */}
            <div className={`relative flex items-center justify-center w-8 h-8 rounded-full border-2 border-white shadow-lg ${
              getHospitalStatusColor(hospital.status)
            } ${selectedHospital === hospital.id ? 'scale-125' : ''}`}>
              <BuildingOffice2Icon className="w-4 h-4 text-white" />
              
              {/* Predicted surge pulse */}
              {hospital.predicted_surge > 50 && (
                <motion.div
                  className="absolute inset-0 rounded-full bg-red-400 opacity-30"
                  animate={{ scale: [1, 1.5, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
              )}
            </div>
            
            {/* Hospital label */}
            <div className={`absolute top-10 left-1/2 transform -translate-x-1/2 bg-black/80 text-white text-xs px-2 py-1 rounded whitespace-nowrap ${
              selectedHospital === hospital.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
            } transition-opacity`}>
              {hospital.name}
            </div>
            
            {/* Capacity indicator */}
            <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2">
              <div className="w-4 h-1 bg-gray-600 rounded overflow-hidden">
                <div 
                  className={`h-full transition-all duration-300 ${
                    getCapacityUtilization(hospital) >= 90 ? 'bg-red-500' :
                    getCapacityUtilization(hospital) >= 75 ? 'bg-yellow-500' : 'bg-green-500'
                  }`}
                  style={{ width: `${getCapacityUtilization(hospital)}%` }}
                />
              </div>
            </div>
          </motion.div>
        )
      })}
      
      {/* Ward boundaries */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none">
        <defs>
          <pattern id="wardPattern" patternUnits="userSpaceOnUse" width="4" height="4">
            <rect width="4" height="4" fill="none" stroke="#374151" strokeWidth="0.5" strokeDasharray="2,2" />
          </pattern>
        </defs>
        
        {/* Ward-A boundary */}
        <rect x="50" y="50" width="120" height="150" fill="url(#wardPattern)" opacity="0.3" />
        <text x="110" y="40" fill="#9ca3af" fontSize="12" textAnchor="middle">Ward-A</text>
        
        {/* Ward-B boundary */}
        <rect x="180" y="80" width="100" height="180" fill="url(#wardPattern)" opacity="0.3" />
        <text x="230" y="70" fill="#9ca3af" fontSize="12" textAnchor="middle">Ward-B</text>
        
        {/* Ward-C boundary */}
        <rect x="290" y="60" width="90" height="160" fill="url(#wardPattern)" opacity="0.3" />
        <text x="335" y="50" fill="#9ca3af" fontSize="12" textAnchor="middle">Ward-C</text>
      </svg>
      
      {/* Map legend */}
      <div className="absolute bottom-4 left-4 bg-black/80 backdrop-blur-sm rounded-lg p-3">
        <div className="text-xs text-white font-medium mb-2">Hospital Status</div>
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span className="text-xs text-gray-300">Normal</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            <span className="text-xs text-gray-300">Warning</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <span className="text-xs text-gray-300">Critical</span>
          </div>
        </div>
      </div>
      
      {/* Zoom controls */}
      <div className="absolute top-4 right-4 flex flex-col space-y-2">
        <button className="glass-effect rounded-lg p-2 text-white hover:bg-white/20">
          <PlusIcon className="w-5 h-5" />
        </button>
        <button className="glass-effect rounded-lg p-2 text-white hover:bg-white/20">
          <MinusIcon className="w-5 h-5" />
        </button>
      </div>
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            Mumbai Surge Map
          </h1>
          <p className="mt-2 text-gray-300">
            Interactive visualization of hospital surge patterns across Mumbai wards
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <select
            value={mapStyle}
            onChange={(e) => setMapStyle(e.target.value)}
            className="rounded-lg bg-white/10 border-white/20 text-white focus:ring-primary-500"
          >
            <option value="dark">Dark Theme</option>
            <option value="satellite">Satellite</option>
            <option value="terrain">Terrain</option>
          </select>
          
          <button className="inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
            <EyeIcon className="mr-2 h-4 w-4" />
            Real-time View
          </button>
        </div>
      </div>

      {/* Main Map Area */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        {/* Map */}
        <div className="lg:col-span-3">
          <div className="glass-effect rounded-lg p-4">
            <div className="map-container h-96 md:h-[500px]">
              <MapPlaceholder />
            </div>
          </div>
        </div>

        {/* Controls & Info Panel */}
        <div className="space-y-6">
          {/* Layer Controls */}
          <div className="glass-effect rounded-lg p-4">
            <h3 className="text-lg font-medium text-white mb-4">Map Layers</h3>
            <div className="space-y-3">
              {layers.map(layer => (
                <div key={layer.id} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: layer.color }}
                    />
                    <span className="text-sm text-gray-300">{layer.name}</span>
                  </div>
                  <button
                    onClick={() => toggleLayer(layer.id)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      layer.enabled ? 'bg-blue-600' : 'bg-gray-600'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        layer.enabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Selected Hospital Info */}
          {selectedHospitalData ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-effect rounded-lg p-4"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-white">Hospital Details</h3>
                <button 
                  onClick={() => setSelectedHospital(null)}
                  className="text-gray-400 hover:text-white"
                >
                  ×
                </button>
              </div>
              
              <div className="space-y-3">
                <div>
                  <h4 className="font-medium text-white">{selectedHospitalData.name}</h4>
                  <p className="text-sm text-gray-400">{selectedHospitalData.ward} • {selectedHospitalData.type}</p>
                </div>
                
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-gray-400">Capacity</p>
                    <p className="text-white font-medium">{selectedHospitalData.capacity}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Current Load</p>
                    <p className="text-blue-400 font-medium">{selectedHospitalData.current_load}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Utilization</p>
                    <p className={`font-medium ${
                      getCapacityUtilization(selectedHospitalData) >= 90 ? 'text-red-400' :
                      getCapacityUtilization(selectedHospitalData) >= 75 ? 'text-yellow-400' : 'text-green-400'
                    }`}>
                      {getCapacityUtilization(selectedHospitalData)}%
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-400">Predicted Surge</p>
                    <p className="text-orange-400 font-medium">+{selectedHospitalData.predicted_surge}</p>
                  </div>
                </div>
                
                <div>
                  <p className="text-gray-400 text-sm mb-1">Departments</p>
                  <div className="flex flex-wrap gap-1">
                    {selectedHospitalData.departments.map(dept => (
                      <span 
                        key={dept} 
                        className="inline-block bg-blue-100/10 text-blue-300 text-xs px-2 py-1 rounded"
                      >
                        {dept}
                      </span>
                    ))}
                  </div>
                </div>
                
                <div className="pt-3 border-t border-white/10">
                  <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    selectedHospitalData.status === 'critical' ? 'bg-red-100/10 text-red-400' :
                    selectedHospitalData.status === 'warning' ? 'bg-yellow-100/10 text-yellow-400' :
                    'bg-green-100/10 text-green-400'
                  }`}>
                    Status: {selectedHospitalData.status.toUpperCase()}
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="glass-effect rounded-lg p-4 text-center">
              <MapPinIcon className="h-12 w-12 mx-auto mb-2 text-gray-500 opacity-50" />
              <p className="text-gray-400">Select a hospital on the map to view details</p>
            </div>
          )}
        </div>
      </div>

      {/* Summary Statistics */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
        <div className="glass-effect rounded-lg p-6 text-center">
          <BuildingOffice2Icon className="h-8 w-8 text-blue-400 mx-auto mb-2" />
          <h4 className="text-lg font-medium text-white">Total Hospitals</h4>
          <p className="text-2xl font-bold text-blue-400">{hospitals.length}</p>
          <p className="text-sm text-gray-400">Across 3 wards</p>
        </div>
        
        <div className="glass-effect rounded-lg p-6 text-center">
          <ExclamationTriangleIcon className="h-8 w-8 text-red-400 mx-auto mb-2" />
          <h4 className="text-lg font-medium text-white">Critical Status</h4>
          <p className="text-2xl font-bold text-red-400">
            {hospitals.filter(h => h.status === 'critical').length}
          </p>
          <p className="text-sm text-gray-400">Need immediate attention</p>
        </div>
        
        <div className="glass-effect rounded-lg p-6 text-center">
          <UserGroupIcon className="h-8 w-8 text-green-400 mx-auto mb-2" />
          <h4 className="text-lg font-medium text-white">Total Capacity</h4>
          <p className="text-2xl font-bold text-green-400">
            {hospitals.reduce((sum, h) => sum + h.capacity, 0)}
          </p>
          <p className="text-sm text-gray-400">Available beds</p>
        </div>
        
        <div className="glass-effect rounded-lg p-6 text-center">
          <ChartBarIcon className="h-8 w-8 text-orange-400 mx-auto mb-2" />
          <h4 className="text-lg font-medium text-white">Predicted Surge</h4>
          <p className="text-2xl font-bold text-orange-400">
            +{hospitals.reduce((sum, h) => sum + h.predicted_surge, 0)}
          </p>
          <p className="text-sm text-gray-400">Next 72 hours</p>
        </div>
      </div>
    </div>
  )
}

// Helper component for missing icons
const PlusIcon = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
  </svg>
)

const MinusIcon = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
  </svg>
)

export default MumbaiMap
