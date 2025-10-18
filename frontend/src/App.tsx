import React from 'react'
import { Routes, Route } from 'react-router-dom'
import { motion } from 'framer-motion'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import AgentOrchestrator from './pages/AgentOrchestrator'
import HospitalOps from './pages/HospitalOps'
import MumbaiMap from './pages/MumbaiMap'
import Analytics from './pages/Analytics'
import Settings from './pages/Settings'
import EventsManagement from './pages/EventsManagement'
import AgentTrace from './pages/AgentTrace'

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  in: { opacity: 1, y: 0 },
  out: { opacity: 0, y: -20 }
}

const pageTransition = {
  type: "tween",
  ease: "anticipate",
  duration: 0.4
}

function App() {
  return (
    <Layout>
      <Routes>
        <Route
          path="/"
          element={
            <motion.div
              initial="initial"
              animate="in"
              exit="out"
              variants={pageVariants}
              transition={pageTransition}
            >
              <Dashboard />
            </motion.div>
          }
        />
        <Route
          path="/agents"
          element={
            <motion.div
              initial="initial"
              animate="in"
              exit="out"
              variants={pageVariants}
              transition={pageTransition}
            >
              <AgentOrchestrator />
            </motion.div>
          }
        />
        <Route
          path="/operations"
          element={
            <motion.div
              initial="initial"
              animate="in"
              exit="out"
              variants={pageVariants}
              transition={pageTransition}
            >
              <HospitalOps />
            </motion.div>
          }
        />
        <Route
          path="/map"
          element={
            <motion.div
              initial="initial"
              animate="in"
              exit="out"
              variants={pageVariants}
              transition={pageTransition}
            >
              <MumbaiMap />
            </motion.div>
          }
        />
        <Route
          path="/analytics"
          element={
            <motion.div
              initial="initial"
              animate="in"
              exit="out"
              variants={pageVariants}
              transition={pageTransition}
            >
              <Analytics />
            </motion.div>
          }
        />
        <Route
          path="/settings"
          element={
            <motion.div
              initial="initial"
              animate="in"
              exit="out"
              variants={pageVariants}
              transition={pageTransition}
            >
              <Settings />
            </motion.div>
          }
        />
        <Route
          path="/events"
          element={
            <motion.div
              initial="initial"
              animate="in"
              exit="out"
              variants={pageVariants}
              transition={pageTransition}
            >
              <EventsManagement />
            </motion.div>
          }
        />
        <Route
          path="/trace"
          element={
            <motion.div
              initial="initial"
              animate="in"
              exit="out"
              variants={pageVariants}
              transition={pageTransition}
            >
              <AgentTrace />
            </motion.div>
          }
        />
      </Routes>
    </Layout>
  )
}

export default App