import { useState, useEffect } from 'react'
import { useUser } from '@clerk/clerk-react'
import { supabase } from '../lib/supabase'
import { QRCodeSVG } from 'qrcode.react'
import { MdEvent, MdPeople, MdQrCodeScanner } from 'react-icons/md'

const MOCK_ATTENDEES = [
  { id: 1, name: 'Ali Khan', email: 'ali@example.com', event: 'Tech Conference 2026', ticket_qr: 'TICKET-ALI-001', checkedIn: false },
  { id: 2, name: 'Sara Ahmed', email: 'sara@example.com', event: 'Tech Conference 2026', ticket_qr: 'TICKET-SARA-002', checkedIn: true },
  { id: 3, name: 'Usman Raza', email: 'usman@example.com', event: 'Tech Conference 2026', ticket_qr: 'TICKET-USMAN-003', checkedIn: false },
  { id: 4, name: 'Fatima Noor', email: 'fatima@example.com', event: 'AI Summit', ticket_qr: 'TICKET-FATIMA-004', checkedIn: false },
]

export default function Dashboard() {
  const { isSignedIn } = useUser()
  const [attendees] = useState(MOCK_ATTENDEES)
  const [selectedEvent, setSelectedEvent] = useState('all')
  const [scannerMode, setScannerMode] = useState(false)
  const [scanInput, setScanInput] = useState('')
  const [scanResult, setScanResult] = useState(null)

  const filtered = selectedEvent === 'all'
    ? attendees
    : attendees.filter(a => a.event === selectedEvent)

  const events = [...new Set(attendees.map(a => a.event))]

  function handleScan() {
    const found = attendees.find(a => a.ticket_qr === scanInput)
    if (found) {
      setScanResult({ ...found, valid: true })
    } else {
      setScanResult({ valid: false, message: 'Invalid ticket' })
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <MdPeople size={32} className="text-blue-600" />
          <h1 className="text-3xl font-bold text-gray-900">Organizer Dashboard</h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="bg-white p-6 rounded-xl shadow-md">
            <div className="flex items-center gap-3 text-blue-600 mb-2">
              <MdEvent size={24} />
              <h3 className="font-semibold text-gray-900">Total Events</h3>
            </div>
            <p className="text-3xl font-bold">{events.length}</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-md">
            <div className="flex items-center gap-3 text-green-600 mb-2">
              <MdPeople size={24} />
              <h3 className="font-semibold text-gray-900">Total Attendees</h3>
            </div>
            <p className="text-3xl font-bold">{attendees.length}</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-md">
            <div className="flex items-center gap-3 text-purple-600 mb-2">
              <MdQrCodeScanner size={24} />
              <h3 className="font-semibold text-gray-900">Checked In</h3>
            </div>
            <p className="text-3xl font-bold">{attendees.filter(a => a.checkedIn).length}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 mb-6">
          <select
            value={selectedEvent}
            onChange={e => setSelectedEvent(e.target.value)}
            className="px-4 py-2 rounded-lg border border-gray-300 bg-white focus:outline-none focus:ring-2 focus:ring-blue-300"
          >
            <option value="all">All Events</option>
            {events.map(e => <option key={e} value={e}>{e}</option>)}
          </select>
          <button
            onClick={() => setScannerMode(!scannerMode)}
            className={`px-4 py-2 rounded-lg font-medium transition ${scannerMode ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-blue-600 hover:bg-blue-700 text-white'}`}
          >
            {scannerMode ? 'Close Scanner' : 'QR Scanner'}
          </button>
        </div>

        {scannerMode && (
          <div className="bg-white rounded-xl shadow-md p-6 mb-8 border-2 border-blue-200">
            <h3 className="text-lg font-semibold mb-4">Validate Ticket</h3>
            <div className="flex gap-3 mb-4">
              <input
                type="text"
                placeholder="Paste or type ticket QR code..."
                value={scanInput}
                onChange={e => setScanInput(e.target.value)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-300"
              />
              <button onClick={handleScan} className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium">
                Validate
              </button>
            </div>
            {scanResult && (
              <div className={`p-4 rounded-lg ${scanResult.valid ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                {scanResult.valid ? (
                  <div>
                    <p className="font-semibold">Valid Ticket!</p>
                    <p>Name: {scanResult.name}</p>
                    <p>Email: {scanResult.email}</p>
                    <p>Event: {scanResult.event}</p>
                  </div>
                ) : (
                  <p className="font-semibold">{scanResult.message}</p>
                )}
              </div>
            )}
          </div>
        )}

        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">Name</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">Email</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">Event</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">Ticket QR</th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filtered.map(a => (
                <tr key={a.id} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4 font-medium text-gray-900">{a.name}</td>
                  <td className="px-6 py-4 text-gray-600">{a.email}</td>
                  <td className="px-6 py-4 text-gray-600">{a.event}</td>
                  <td className="px-6 py-4">
                    <div className="w-12 h-12">
                      <QRCodeSVG value={a.ticket_qr} size={48} />
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${a.checkedIn ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {a.checkedIn ? 'Checked In' : 'Pending'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="text-center py-12 text-gray-400">No attendees found.</div>
          )}
        </div>
      </div>
    </div>
  )
}
