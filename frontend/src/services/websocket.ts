import { io, Socket } from 'socket.io-client'
import toast from 'react-hot-toast'

interface WebSocketEvents {
  // Agent status updates
  'agent_status_update': {
    agentId: string
    status: 'active' | 'idle' | 'error' | 'monitoring'
    metrics: {
      throughput: number
      latency: number
      errorRate: number
      confidence: number
    }
    lastAction: string
    timestamp: string
  }

  // Hospital data updates
  'hospital_capacity_update': {
    wardId: string
    hospitalId?: string
    totalBeds: number
    occupiedBeds: number
    criticalPatients: number
    timestamp: string
  }

  // Real-time alerts
  'operational_alert': {
    id: string
    type: 'critical' | 'warning' | 'info'
    title: string
    message: string
    ward: string
    department: string
    timestamp: string
    priority: number
  }

  // AQI updates
  'aqi_update': {
    stationId: string
    ward: string
    aqi: number
    category: string
    pollutants: {
      pm25: number
      pm10: number
      no2: number
      so2: number
      co: number
      o3: number
    }
    timestamp: string
  }

  // Surge prediction updates
  'surge_prediction_update': {
    ward: string
    department: string
    predictedDemand: number
    confidence: number
    factors: {
      aqi_factor: number
      weather_factor: number
      event_factor: number
    }
    timestamp: string
  }

  // Staff status updates
  'staff_status_update': {
    staffId: string
    status: 'available' | 'busy' | 'break' | 'off-duty'
    location: string
    currentPatients?: number
    department: string
    timestamp: string
  }

  // Resource inventory updates
  'inventory_update': {
    resourceId: string
    currentStock: number
    status: 'adequate' | 'low' | 'critical' | 'expired'
    location: string
    timestamp: string
  }

  // Pipeline execution updates
  'pipeline_status': {
    pipelineId: string
    status: 'running' | 'completed' | 'failed'
    stage: string
    progress: number
    result?: any
    timestamp: string
  }
}

export type WebSocketEventType = keyof WebSocketEvents
export type WebSocketEventData<T extends WebSocketEventType> = WebSocketEvents[T]

class WebSocketService {
  private socket: Socket | null = null
  private reconnectAttempts = 0
  private maxReconnectAttempts = 5
  private eventListeners: Map<string, Set<(data: any) => void>> = new Map()
  private isConnected = false

  constructor() {
    this.connect()
  }

  private connect() {
    const socketUrl = import.meta.env.VITE_WEBSOCKET_URL || 'ws://localhost:8000'
    
    try {
      this.socket = io(socketUrl, {
        transports: ['websocket', 'polling'],
        timeout: 10000,
        reconnection: true,
        reconnectionDelay: 2000,
        reconnectionDelayMax: 10000,
        maxReconnectionAttempts: this.maxReconnectAttempts
      })

      this.setupEventHandlers()
    } catch (error) {
      console.error('Failed to initialize WebSocket connection:', error)
      this.handleConnectionError()
    }
  }

  private setupEventHandlers() {
    if (!this.socket) return

    this.socket.on('connect', () => {
      console.log('✅ WebSocket connected successfully')
      this.isConnected = true
      this.reconnectAttempts = 0
      
      // Show success toast only on reconnection
      if (this.reconnectAttempts > 0) {
        toast.success('Real-time connection restored', {
          duration: 3000,
          icon: '🔄'
        })
      }

      // Subscribe to Mumbai-specific data streams
      this.socket?.emit('join_rooms', ['mumbai', 'surge_ops', 'alerts'])
    })

    this.socket.on('disconnect', (reason) => {
      console.warn('⚠️ WebSocket disconnected:', reason)
      this.isConnected = false
      
      if (reason !== 'io client disconnect') {
        toast.error('Lost real-time connection', {
          duration: 4000,
          icon: '📡'
        })
      }
    })

    this.socket.on('connect_error', (error) => {
      console.error('❌ WebSocket connection error:', error)
      this.handleConnectionError()
    })

    this.socket.on('reconnect', (attemptNumber) => {
      console.log(`🔄 WebSocket reconnected after ${attemptNumber} attempts`)
      this.isConnected = true
    })

    this.socket.on('reconnect_error', (error) => {
      console.error('❌ WebSocket reconnection failed:', error)
      this.reconnectAttempts++
    })

    this.socket.on('reconnect_failed', () => {
      console.error('❌ WebSocket reconnection failed permanently')
      toast.error('Cannot establish real-time connection', {
        duration: 5000,
        icon: '❌'
      })
    })

    // Set up event forwarding
    this.setupEventForwarding()
  }

  private setupEventForwarding() {
    if (!this.socket) return

    // Forward all WebSocket events to registered listeners
    const eventTypes: WebSocketEventType[] = [
      'agent_status_update',
      'hospital_capacity_update',
      'operational_alert',
      'aqi_update',
      'surge_prediction_update',
      'staff_status_update',
      'inventory_update',
      'pipeline_status'
    ]

    eventTypes.forEach(eventType => {
      this.socket?.on(eventType, (data) => {
        console.log(`📨 Received ${eventType}:`, data)
        this.notifyListeners(eventType, data)
      })
    })
  }

  private handleConnectionError() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      toast.error('Real-time connection failed. Using cached data.', {
        duration: 5000,
        icon: '⚠️'
      })
    }
  }

  private notifyListeners(eventType: string, data: any) {
    const listeners = this.eventListeners.get(eventType)
    if (listeners) {
      listeners.forEach(listener => {
        try {
          listener(data)
        } catch (error) {
          console.error(`Error in event listener for ${eventType}:`, error)
        }
      })
    }
  }

  // Public methods
  public on<T extends WebSocketEventType>(
    eventType: T, 
    callback: (data: WebSocketEventData<T>) => void
  ): () => void {
    if (!this.eventListeners.has(eventType)) {
      this.eventListeners.set(eventType, new Set())
    }
    
    const listeners = this.eventListeners.get(eventType)!
    listeners.add(callback)
    
    // Return unsubscribe function
    return () => {
      listeners.delete(callback)
      if (listeners.size === 0) {
        this.eventListeners.delete(eventType)
      }
    }
  }

  public emit(eventType: string, data: any) {
    if (this.socket && this.isConnected) {
      this.socket.emit(eventType, data)
    } else {
      console.warn(`Cannot emit ${eventType}: WebSocket not connected`)
    }
  }

  public getConnectionStatus(): 'connected' | 'connecting' | 'disconnected' {
    if (this.isConnected) return 'connected'
    if (this.socket && this.socket.connecting) return 'connecting'
    return 'disconnected'
  }

  public disconnect() {
    if (this.socket) {
      this.socket.disconnect()
      this.socket = null
      this.isConnected = false
    }
  }

  public reconnect() {
    if (this.socket) {
      this.socket.connect()
    } else {
      this.connect()
    }
  }

  // Specialized subscription methods for common use cases
  public subscribeToAgentUpdates(callback: (data: WebSocketEventData<'agent_status_update'>) => void) {
    return this.on('agent_status_update', callback)
  }

  public subscribeToHospitalCapacity(callback: (data: WebSocketEventData<'hospital_capacity_update'>) => void) {
    return this.on('hospital_capacity_update', callback)
  }

  public subscribeToAlerts(callback: (data: WebSocketEventData<'operational_alert'>) => void) {
    return this.on('operational_alert', (data) => {
      // Show toast notification for critical alerts
      if (data.type === 'critical') {
        toast.error(`${data.title}: ${data.message}`, {
          duration: 8000,
          icon: '🚨'
        })
      } else if (data.type === 'warning') {
        toast.error(data.title, {
          duration: 5000,
          icon: '⚠️'
        })
      }
      
      callback(data)
    })
  }

  public subscribeToAQIUpdates(callback: (data: WebSocketEventData<'aqi_update'>) => void) {
    return this.on('aqi_update', callback)
  }

  public subscribeToPipelineUpdates(callback: (data: WebSocketEventData<'pipeline_status'>) => void) {
    return this.on('pipeline_status', (data) => {
      // Show toast for pipeline completion
      if (data.status === 'completed') {
        toast.success(`Pipeline ${data.pipelineId} completed successfully`, {
          duration: 4000,
          icon: '✅'
        })
      } else if (data.status === 'failed') {
        toast.error(`Pipeline ${data.pipelineId} failed`, {
          duration: 5000,
          icon: '❌'
        })
      }
      
      callback(data)
    })
  }

  // Mumbai-specific data subscriptions
  public subscribeToMumbaiAlerts(callback: (data: WebSocketEventData<'operational_alert'>) => void) {
    return this.on('operational_alert', (data) => {
      // Only forward Mumbai-related alerts
      if (['Ward-A', 'Ward-B', 'Ward-C'].includes(data.ward)) {
        callback(data)
      }
    })
  }

  public requestLiveData(dataType: 'agents' | 'hospitals' | 'aqi' | 'all') {
    this.emit('request_live_data', { type: dataType, location: 'mumbai' })
  }
}

// Create singleton instance
const webSocketService = new WebSocketService()

export default webSocketService
export { WebSocketService }