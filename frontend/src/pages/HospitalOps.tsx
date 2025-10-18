import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { motion } from 'framer-motion'
import { format, addHours, subHours } from 'date-fns'
import toast from 'react-hot-toast'
import {
  UsersIcon,
  UserGroupIcon,
  BuildingOffice2Icon,
  CalendarIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  PlusIcon,
  AdjustmentsHorizontalIcon,
  HeartIcon,
  UserIcon,
  ClipboardDocumentListIcon
} from '@heroicons/react/24/outline'
import { apiService, Schedule } from '../services/api'
import LoadingSpinner from '../components/LoadingSpinner'

interface StaffMember {
  id: string
  name: string
  role: 'doctor' | 'nurse' | 'technician'
  department: string
  shift: 'morning' | 'evening' | 'night'
  status: 'available' | 'busy' | 'break' | 'off-duty'
  specialization?: string
}

interface WardCapacity {
  ward: string
  total_beds: number
  occupied_beds: number
  available_beds: number
  critical_patients: number
  upcoming_discharges: number
  predicted_admissions: number
}

const HospitalOps: React.FC = () => {
  const [selectedWard, setSelectedWard] = useState('Ward-A')
  const [selectedDepartment, setSelectedDepartment] = useState('Emergency')
  const [timeRange, setTimeRange] = useState('24h')
  
  const queryClient = useQueryClient()

  // Mock staff data
  const staffMembers: StaffMember[] = [
    { id: '1', name: 'Dr. Priya Sharma', role: 'doctor', department: 'Emergency', shift: 'morning', status: 'available', specialization: 'Emergency Medicine' },
    { id: '2', name: 'Nurse Ravi Kumar', role: 'nurse', department: 'Emergency', shift: 'morning', status: 'busy' },
    { id: '3', name: 'Dr. Amit Patel', role: 'doctor', department: 'General', shift: 'evening', status: 'available', specialization: 'Internal Medicine' },
    { id: '4', name: 'Nurse Sunita Desai', role: 'nurse', department: 'Pediatrics', shift: 'night', status: 'break' },
    { id: '5', name: 'Tech Vikram Singh', role: 'technician', department: 'Emergency', shift: 'morning', status: 'available' },
  ]

  // Mock ward capacity data
  const wardCapacities: WardCapacity[] = [
    {
      ward: 'Ward-A',
      total_beds: 150,
      occupied_beds: 128,
      available_beds: 22,
      critical_patients: 12,
      upcoming_discharges: 8,
      predicted_admissions: 15
    },
    {
      ward: 'Ward-B',
      total_beds: 120,
      occupied_beds: 95,
      available_beds: 25,
      critical_patients: 6,
      upcoming_discharges: 12,
      predicted_admissions: 10
    },
    {
      ward: 'Ward-C',
      total_beds: 180,
      occupied_beds: 165,
      available_beds: 15,
      critical_patients: 18,
      upcoming_discharges: 5,
      predicted_admissions: 20
    }
  ]

  // Fetch schedules
  const { data: schedules, isLoading: schedulesLoading } = useQuery(
    ['schedules', selectedWard, selectedDepartment],
    () => apiService.getSchedules({
      ward: selectedWard,
      department: selectedDepartment,
      start: format(new Date(), 'yyyy-MM-dd\'T\'00:00:00\'Z\''),
      end: format(addHours(new Date(), 48), 'yyyy-MM-dd\'T\'23:59:59\'Z\'')
    }),
    { enabled: !!selectedWard && !!selectedDepartment }
  )

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'text-green-400 bg-green-400/10 border-green-400/30'
      case 'busy': return 'text-red-400 bg-red-400/10 border-red-400/30'
      case 'break': return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30'
      case 'off-duty': return 'text-gray-400 bg-gray-400/10 border-gray-400/30'
      default: return 'text-gray-400 bg-gray-400/10 border-gray-400/30'
    }
  }

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'doctor': return UserIcon
      case 'nurse': return HeartIcon
      case 'technician': return AdjustmentsHorizontalIcon
      default: return UserIcon
    }
  }

  const getBedUtilization = (capacity: WardCapacity) => {
    return Math.round((capacity.occupied_beds / capacity.total_beds) * 100)
  }

  const getUtilizationColor = (utilization: number) => {
    if (utilization >= 90) return 'text-red-400'
    if (utilization >= 75) return 'text-yellow-400'
    return 'text-green-400'
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">
            Hospital Operations
          </h1>
          <p className="mt-2 text-gray-300">
            Real-time resource management, scheduling, and capacity monitoring
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <select
            value={selectedWard}
            onChange={(e) => setSelectedWard(e.target.value)}
            className="rounded-lg bg-white/10 border-white/20 text-white focus:ring-primary-500"
          >
            <option value="Ward-A">Ward-A (Central)</option>
            <option value="Ward-B">Ward-B (South)</option>
            <option value="Ward-C">Ward-C (North)</option>
          </select>
          
          <select
            value={selectedDepartment}
            onChange={(e) => setSelectedDepartment(e.target.value)}
            className="rounded-lg bg-white/10 border-white/20 text-white focus:ring-primary-500"
          >
            <option value="Emergency">Emergency</option>
            <option value="General">General</option>
            <option value="Pediatrics">Pediatrics</option>
          </select>
        </div>
      </div>

      {/* Capacity Overview */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {wardCapacities.map((capacity, index) => {
          const utilization = getBedUtilization(capacity)
          return (
            <motion.div
              key={capacity.ward}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`glass-effect rounded-lg p-6 border-l-4 ${
                capacity.ward === selectedWard ? 'border-blue-500 bg-blue-500/5' : 'border-gray-500'
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-white">{capacity.ward}</h3>
                <BuildingOffice2Icon className="h-6 w-6 text-blue-400" />
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-300">Bed Utilization</span>
                  <span className={`text-sm font-medium ${getUtilizationColor(utilization)}`}>
                    {utilization}%
                  </span>
                </div>
                
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-300 ${
                      utilization >= 90 ? 'bg-red-500' :
                      utilization >= 75 ? 'bg-yellow-500' : 'bg-green-500'
                    }`}
                    style={{ width: `${utilization}%` }}
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-400">Occupied</p>
                    <p className="text-white font-medium">{capacity.occupied_beds}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Available</p>
                    <p className="text-green-400 font-medium">{capacity.available_beds}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Critical</p>
                    <p className="text-red-400 font-medium">{capacity.critical_patients}</p>
                  </div>
                  <div>
                    <p className="text-gray-400">Predicted</p>
                    <p className="text-blue-400 font-medium">+{capacity.predicted_admissions}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Staff Management */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Current Staff */}
        <div className="glass-effect rounded-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-medium text-white">Current Staff - {selectedWard}</h3>
            <button className="inline-flex items-center rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700">
              <PlusIcon className="mr-1 h-4 w-4" />
              Add Staff
            </button>
          </div>
          
          <div className="space-y-3">
            {staffMembers
              .filter(staff => staff.department === selectedDepartment || staff.department === 'Emergency')
              .map((staff, index) => {
                const RoleIcon = getRoleIcon(staff.role)
                return (
                  <motion.div
                    key={staff.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/10 hover:bg-white/10 transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="rounded-full p-2 bg-blue-500/20">
                        <RoleIcon className="h-5 w-5 text-blue-400" />
                      </div>
                      <div>
                        <h4 className="font-medium text-white">{staff.name}</h4>
                        <p className="text-sm text-gray-400">
                          {staff.role} • {staff.department} • {staff.shift} shift
                        </p>
                        {staff.specialization && (
                          <p className="text-xs text-blue-300">{staff.specialization}</p>
                        )}
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium border ${
                        getStatusColor(staff.status)
                      }`}>
                        {staff.status}
                      </span>
                    </div>
                  </motion.div>
                )
              })}
          </div>
        </div>

        {/* Schedule Overview */}
        <div className="glass-effect rounded-lg p-6">
          <h3 className="mb-6 text-lg font-medium text-white">Schedule Overview</h3>
          
          {schedulesLoading ? (
            <LoadingSpinner />
          ) : schedules && schedules.length > 0 ? (
            <div className="space-y-3">
              {schedules.slice(0, 10).map((schedule, index) => (
                <motion.div
                  key={`${schedule.ward}-${schedule.shift_start}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/10"
                >
                  <div>
                    <div className="flex items-center space-x-2">
                      <CalendarIcon className="h-4 w-4 text-blue-400" />
                      <span className="text-sm font-medium text-white">
                        {format(new Date(schedule.shift_start), 'MMM dd, HH:mm')}
                      </span>
                      <span className="text-xs text-gray-400">-</span>
                      <span className="text-sm text-gray-300">
                        {format(new Date(schedule.shift_end), 'HH:mm')}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">
                      {schedule.department} • {schedule.ward}
                    </p>
                  </div>
                  
                  <div className="text-right text-sm text-gray-300">
                    <div className="flex items-center space-x-2">
                      <UserIcon className="h-4 w-4" />
                      <span>{schedule.doctors}</span>
                      <HeartIcon className="h-4 w-4" />
                      <span>{schedule.nurses}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
              
              {schedules.length === 0 && (
                <div className="text-center text-gray-400 py-8">
                  <ClipboardDocumentListIcon className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No schedules found</p>
                  <p className="text-sm">Run the pipeline to generate schedules</p>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center text-gray-400 py-8">
              <ClipboardDocumentListIcon className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>No schedules available</p>
              <p className="text-sm">Generate schedules using the AI pipeline</p>
            </div>
          )}
        </div>
      </div>

      {/* Resource Allocation */}
      <div className="glass-effect rounded-lg p-6">
        <h3 className="mb-6 text-lg font-medium text-white">Resource Allocation Overview</h3>
        
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          <div className="text-center">
            <UserGroupIcon className="h-8 w-8 text-blue-400 mx-auto mb-2" />
            <h4 className="text-lg font-medium text-white">Total Staff</h4>
            <p className="text-2xl font-bold text-blue-400">{staffMembers.length}</p>
            <p className="text-sm text-gray-400">On duty now</p>
          </div>
          
          <div className="text-center">
            <CheckCircleIcon className="h-8 w-8 text-green-400 mx-auto mb-2" />
            <h4 className="text-lg font-medium text-white">Available</h4>
            <p className="text-2xl font-bold text-green-400">
              {staffMembers.filter(s => s.status === 'available').length}
            </p>
            <p className="text-sm text-gray-400">Ready for assignment</p>
          </div>
          
          <div className="text-center">
            <ExclamationTriangleIcon className="h-8 w-8 text-red-400 mx-auto mb-2" />
            <h4 className="text-lg font-medium text-white">Busy</h4>
            <p className="text-2xl font-bold text-red-400">
              {staffMembers.filter(s => s.status === 'busy').length}
            </p>
            <p className="text-sm text-gray-400">Currently engaged</p>
          </div>
          
          <div className="text-center">
            <ClockIcon className="h-8 w-8 text-yellow-400 mx-auto mb-2" />
            <h4 className="text-lg font-medium text-white">On Break</h4>
            <p className="text-2xl font-bold text-yellow-400">
              {staffMembers.filter(s => s.status === 'break').length}
            </p>
            <p className="text-sm text-gray-400">Break time</p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <button className="glass-effect rounded-lg p-4 text-left hover:bg-white/10 transition-colors">
          <PlusIcon className="h-6 w-6 text-green-400 mb-2" />
          <h4 className="font-medium text-white">Add Emergency Staff</h4>
          <p className="text-sm text-gray-400">Quick staff allocation for surge</p>
        </button>
        
        <button className="glass-effect rounded-lg p-4 text-left hover:bg-white/10 transition-colors">
          <AdjustmentsHorizontalIcon className="h-6 w-6 text-blue-400 mb-2" />
          <h4 className="font-medium text-white">Optimize Schedules</h4>
          <p className="text-sm text-gray-400">AI-powered schedule optimization</p>
        </button>
        
        <button className="glass-effect rounded-lg p-4 text-left hover:bg-white/10 transition-colors">
          <BuildingOffice2Icon className="h-6 w-6 text-purple-400 mb-2" />
          <h4 className="font-medium text-white">Manage Beds</h4>
          <p className="text-sm text-gray-400">Bed allocation and transfers</p>
        </button>
        
        <button className="glass-effect rounded-lg p-4 text-left hover:bg-white/10 transition-colors">
          <ExclamationTriangleIcon className="h-6 w-6 text-orange-400 mb-2" />
          <h4 className="font-medium text-white">Emergency Protocol</h4>
          <p className="text-sm text-gray-400">Activate surge response</p>
        </button>
      </div>
    </div>
  )
}

export default HospitalOps
