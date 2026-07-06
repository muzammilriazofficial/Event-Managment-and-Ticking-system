import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import AIAssistant from './components/AIAssistant'
import KommunicateChat from './components/KommunicateChat'
import Home from './pages/Home'
import EventDetail from './pages/EventDetail'
import Dashboard from './pages/Dashboard'

export default function App() {
  return (
    <div className="flex flex-col min-h-screen">
      <KommunicateChat />
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/event/:id" element={<EventDetail />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </main>
      <AIAssistant />
      <Footer />
    </div>
  )
}
