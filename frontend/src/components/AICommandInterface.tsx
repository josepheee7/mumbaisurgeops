import React, { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useMutation, useQueryClient } from 'react-query'
import toast from 'react-hot-toast'
import {
  MicrophoneIcon,
  PaperAirplaneIcon,
  CommandLineIcon,
  SparklesIcon,
  StopIcon
} from '@heroicons/react/24/outline'
import { apiService } from '../services/api'

interface CommandHistoryItem {
  id: string
  command: string
  response: string
  timestamp: Date
  status: 'success' | 'error' | 'processing'
}

interface AICommandInterfaceProps {
  isOpen: boolean
  onClose: () => void
}

const AICommandInterface: React.FC<AICommandInterfaceProps> = ({ isOpen, onClose }) => {
  const [command, setCommand] = useState('')
  const [isListening, setIsListening] = useState(false)
  const [history, setHistory] = useState<CommandHistoryItem[]>([])
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const queryClient = useQueryClient()

  // Agent command mutation
  const runAgentMutation = useMutation(
    (objective: string) => apiService.runAgent({ objective, max_steps: 8 }),
    {
      onMutate: (objective) => {
        const newItem: CommandHistoryItem = {
          id: Date.now().toString(),
          command: objective,
          response: 'Processing your request...',
          timestamp: new Date(),
          status: 'processing'
        }
        setHistory(prev => [newItem, ...prev])
      },
      onSuccess: (data, objective) => {
        setHistory(prev => prev.map(item => 
          item.command === objective && item.status === 'processing'
            ? { 
                ...item, 
                response: data?.result || 'Command completed successfully',
                status: 'success'
              }
            : item
        ))
        queryClient.invalidateQueries()
        toast.success('AI command executed successfully!')
      },
      onError: (error: any, objective) => {
        setHistory(prev => prev.map(item => 
          item.command === objective && item.status === 'processing'
            ? { 
                ...item, 
                response: `Error: ${error.message}`,
                status: 'error'
              }
            : item
        ))
        toast.error('Command failed to execute')
      }
    }
  )

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!command.trim()) return

    runAgentMutation.mutate(command.trim())
    setCommand('')
  }

  const handleVoiceCommand = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      toast.error('Voice recognition not supported in this browser')
      return
    }

    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition
    const recognition = new SpeechRecognition()

    recognition.continuous = false
    recognition.interimResults = false
    recognition.lang = 'en-IN' // Indian English

    recognition.onstart = () => {
      setIsListening(true)
      toast('Listening... Speak your command')
    }

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript
      setCommand(transcript)
      toast.success(`Voice command captured: "${transcript}"`)
    }

    recognition.onerror = () => {
      toast.error('Voice recognition failed')
      setIsListening(false)
    }

    recognition.onend = () => {
      setIsListening(false)
    }

    if (isListening) {
      recognition.stop()
    } else {
      recognition.start()
    }
  }

  const suggestedCommands = [
    "Show me the current surge status for Ward-A Emergency department",
    "Generate a forecast for the next 48 hours considering monsoon impact",
    "Create staff schedules for high AQI conditions this weekend",
    "Draft a multilingual advisory for Ganesh Chaturthi preparations",
    "Analyze risk factors for all Mumbai wards and prioritize resources",
    "Optimize bed allocation based on current weather predictions",
    "Generate synthetic demand data for the past week for testing"
  ]

  const getStatusColor = (status: CommandHistoryItem['status']) => {
    switch (status) {
      case 'success': return 'text-green-400 border-green-400/30 bg-green-400/10'
      case 'error': return 'text-red-400 border-red-400/30 bg-red-400/10'
      case 'processing': return 'text-blue-400 border-blue-400/30 bg-blue-400/10'
    }
  }

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isOpen])

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="w-full max-w-4xl max-h-[90vh] overflow-hidden rounded-xl glass-effect border border-white/20"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <div className="flex items-center space-x-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg mumbai-gradient">
                  <SparklesIcon className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">Assistant</h2>
                  <p className="text-sm text-gray-300">Ask questions or run actions across the system</p>
                </div>
              </div>

              <button
                onClick={onClose}
                className="rounded-lg p-2 text-gray-400 hover:bg-white/10 hover:text-white"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Content */}
            <div className="flex h-96">
              {/* Recent actions */}
              <div className="w-1/2 p-4 border-r border-white/10 overflow-y-auto">
                <h3 className="text-sm font-medium text-gray-300 mb-3">Recent actions</h3>
                <div className="space-y-3">
                  {history.length === 0 ? (
                    <div className="text-center text-gray-500 py-8">
                      <CommandLineIcon className="h-12 w-12 mx-auto mb-2 opacity-50" />
                      <p>No recent actions</p>
                      <p className="text-xs">Try the suggestions below</p>
                    </div>
                  ) : (
                    history.map((item) => (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`rounded-lg border p-3 ${getStatusColor(item.status)}`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-medium">Command</span>
                          <span className="text-xs">
                            {item.timestamp.toLocaleTimeString()}
                          </span>
                        </div>
                        <p className="text-sm mb-2">{item.command}</p>
                        <div className="text-xs text-gray-300 break-words whitespace-pre-wrap max-h-20 overflow-y-auto">
                          <span className="font-medium">Response:</span> {item.response}
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>
              </div>

              {/* Command Input */}
              <div className="w-1/2 p-4 flex flex-col">
                <h3 className="text-sm font-medium text-gray-300 mb-3">Ask or type an instruction</h3>
                
                {/* Command Form */}
                <form onSubmit={handleSubmit} className="mb-4">
                  <div className="relative">
                    <textarea
                      ref={inputRef}
                      value={command}
                      onChange={(e) => setCommand(e.target.value)}
                      placeholder="Describe what you need the system to do..."
                      className="w-full h-24 resize-none rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent p-3 pr-20"
                      disabled={runAgentMutation.isLoading}
                    />
                    <div className="absolute bottom-3 right-3 flex space-x-2">
                      <button
                        type="button"
                        onClick={handleVoiceCommand}
                        className={`p-2 rounded-md transition-colors ${
                          isListening 
                            ? 'bg-red-500 hover:bg-red-600 text-white' 
                            : 'bg-white/10 hover:bg-white/20 text-gray-400 hover:text-white'
                        }`}
                      >
                        {isListening ? (
                          <StopIcon className="h-4 w-4" />
                        ) : (
                          <MicrophoneIcon className="h-4 w-4" />
                        )}
                      </button>
                      <button
                        type="submit"
                        disabled={!command.trim() || runAgentMutation.isLoading}
                        className="p-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <PaperAirplaneIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </form>

                {/* Suggested Commands */}
                <div className="flex-1 overflow-y-auto">
                  <h4 className="text-xs font-medium text-gray-400 mb-2 uppercase tracking-wide">
                    Suggested Commands
                  </h4>
                  <div className="space-y-2">
                    {suggestedCommands.map((suggestion, index) => (
                      <motion.button
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        onClick={() => setCommand(suggestion)}
                        className="w-full text-left text-sm text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 rounded-lg p-2 transition-colors"
                      >
                        {suggestion}
                      </motion.button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-white/10 bg-white/5">
              <div className="flex items-center justify-between text-xs text-gray-400">
                <div className="flex items-center space-x-4">
                  <span>💡 Powered by Local AI</span>
                  <span>🎤 Voice commands supported</span>
                  <span>🌍 Multilingual processing</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className={`h-2 w-2 rounded-full ${
                    runAgentMutation.isLoading ? 'bg-blue-400 animate-pulse' : 'bg-green-400'
                  }`}></div>
                  <span>{runAgentMutation.isLoading ? 'Processing...' : 'Ready'}</span>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default AICommandInterface