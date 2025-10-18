// Re-export all types from the API service for consistency
export * from '../services/api'

// Additional UI-specific types
export interface DashboardMetrics {
  totalDemand: number
  peakDemand: number
  activeWards: number
  activeAgents: number
}

export interface MapMarker {
  id: string
  ward: string
  lat: number
  lng: number
  type: 'hospital' | 'aqi_station' | 'event'
  data: {
    name: string
    value: number
    severity?: 'low' | 'medium' | 'high'
    description?: string
  }
}

export interface AgentWorkflowNode {
  id: string
  name: string
  type: 'agent' | 'data' | 'decision'
  status: 'active' | 'idle' | 'error' | 'complete'
  position: { x: number; y: number }
  data: {
    label: string
    description: string
    confidence?: number
    lastRun?: string
  }
}

export interface AgentWorkflowEdge {
  id: string
  source: string
  target: string
  label?: string
  animated?: boolean
}

export interface NotificationItem {
  id: string
  type: 'info' | 'warning' | 'error' | 'success'
  title: string
  message: string
  timestamp: string
  read?: boolean
  actions?: {
    label: string
    action: () => void
  }[]
}

export interface Language {
  code: 'en' | 'hi' | 'mr'
  name: string
  nativeName: string
  flag: string
}

export interface ThemeConfig {
  primary: string
  secondary: string
  accent: string
  background: string
  surface: string
  text: string
}

export interface UserPreferences {
  language: string
  theme: 'light' | 'dark' | 'auto'
  notifications: boolean
  autoRefresh: boolean
  refreshInterval: number
}

export interface HospitalInfo {
  id: string
  name: string
  ward: string
  beds: {
    total: number
    occupied: number
    available: number
    icu: number
    emergency: number
  }
  staff: {
    doctors: number
    nurses: number
    support: number
  }
  contact: {
    phone: string
    email: string
    address: string
  }
  coordinates: {
    lat: number
    lng: number
  }
}

export interface WeatherData {
  timestamp: string
  temperature: number
  humidity: number
  rainfall: number
  windSpeed: number
  visibility: number
  description: string
}

export interface AQIData {
  timestamp: string
  aqi: number
  category: 'Good' | 'Satisfactory' | 'Moderate' | 'Poor' | 'Very Poor' | 'Severe'
  pollutants: {
    pm25: number
    pm10: number
    no2: number
    so2: number
    co: number
    o3: number
  }
  station: string
  ward: string
}

export interface MumbaiWard {
  id: string
  name: string
  code: string
  area: number // in sq km
  population: number
  hospitals: number
  boundaries: {
    type: 'Polygon'
    coordinates: number[][][]
  }
  center: {
    lat: number
    lng: number
  }
}