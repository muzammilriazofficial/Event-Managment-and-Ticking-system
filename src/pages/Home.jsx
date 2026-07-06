import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { MdEventSeat, MdDateRange, MdLocationOn } from 'react-icons/md'

const MOCK_EVENTS = [
  { id: 1, title: 'Tech Conference 2026', description: 'A conference about the latest in tech.', date: '2026-08-15', location: 'Karachi Expo Center', image_url: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800', price: 1500, capacity: 500, booked: 120 },
  { id: 2, title: 'AI Summit', description: 'Exploring artificial intelligence and machine learning.', date: '2026-09-20', location: 'Lahore Convention Center', image_url: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800', price: 2000, capacity: 300, booked: 89 },
  { id: 3, title: 'Startup Pitch Night', description: 'Startups pitch to top investors.', date: '2026-10-05', location: 'Islamabad', image_url: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=800', price: 500, capacity: 200, booked: 45 },
  { id: 4, title: 'Web3 Hackathon', description: 'Build the next big thing on blockchain.', date: '2026-11-12', location: 'Karachi', image_url: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800', price: 0, capacity: 150, booked: 150 },
  { id: 5, title: 'Design Workshop', description: 'UI/UX design masterclass.', date: '2026-07-25', location: 'Online', image_url: 'https://images.unsplash.com/photo-1559028012-481c04fa702d?w=800', price: 800, capacity: 100, booked: 33 },
  { id: 6, title: 'Cloud Native Meetup', description: 'Docker, Kubernetes, and cloud tech.', date: '2026-12-08', location: 'Karachi', image_url: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800', price: 300, capacity: 250, booked: 110 },
]

export default function Home() {
  const [events, setEvents] = useState(MOCK_EVENTS)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchEvents()
  }, [])

  async function fetchEvents() {
    setLoading(true)
    try {
      const { data } = await supabase.from('events').select('*')
      if (data && data.length > 0) setEvents(data)
    } catch { /* use mock data */ }
    setLoading(false)
  }

  const filtered = events.filter(e =>
    e.title.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-br from-blue-600 to-purple-700 text-white py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Discover Amazing Events</h1>
          <p className="text-lg text-blue-100 mb-8">Book tickets, attend events, and connect with your community.</p>
          <div className="relative max-w-xl">
            <input
              type="text"
              placeholder="Search events..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full px-5 py-3 rounded-xl text-gray-900 bg-white shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-12">
        {loading ? (
          <div className="text-center py-20 text-gray-500">Loading events...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filtered.map(event => (
              <Link key={event.id} to={`/event/${event.id}`} className="group">
                <div className="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                  <div className="h-48 overflow-hidden">
                    <img src={event.image_url} alt={event.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                  </div>
                  <div className="p-5">
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">{event.title}</h3>
                    <p className="text-gray-600 text-sm mb-3 line-clamp-2">{event.description}</p>
                    <div className="flex flex-wrap gap-3 text-sm text-gray-500 mb-3">
                      <span className="flex items-center gap-1"><MdDateRange /> {new Date(event.date).toLocaleDateString()}</span>
                      <span className="flex items-center gap-1"><MdLocationOn /> {event.location}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-bold text-blue-600">
                        {event.price === 0 ? 'Free' : `PKR ${event.price.toLocaleString()}`}
                      </span>
                      <span className="flex items-center gap-1 text-sm text-gray-500">
                        <MdEventSeat /> {event.capacity - event.booked} left
                      </span>
                    </div>
                    <div className="mt-3 w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-blue-600 h-2 rounded-full" style={{ width: `${(event.booked / event.capacity) * 100}%` }}></div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
        {filtered.length === 0 && !loading && (
          <div className="text-center py-20 text-gray-400 text-lg">No events found.</div>
        )}
      </div>
    </div>
  )
}
