import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useUser } from '@clerk/clerk-react'
import { supabase } from '../lib/supabase'
import { QRCodeSVG } from 'qrcode.react'
import { MdDateRange, MdLocationOn, MdEventSeat, MdArrowBack, MdCheck, MdContentCopy } from 'react-icons/md'

const MOCK_EVENTS = [
  { id: 1, title: 'Tech Conference 2026', description: 'A conference about the latest in tech.', date: '2026-08-15', location: 'Karachi Expo Center', image_url: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800', price: 1500, capacity: 500, booked: 120 },
  { id: 2, title: 'AI Summit', description: 'Exploring artificial intelligence and machine learning.', date: '2026-09-20', location: 'Lahore Convention Center', image_url: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800', price: 2000, capacity: 300, booked: 89 },
  { id: 3, title: 'Startup Pitch Night', description: 'Startups pitch to top investors.', date: '2026-10-05', location: 'Islamabad', image_url: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=800', price: 500, capacity: 200, booked: 45 },
  { id: 4, title: 'Web3 Hackathon', description: 'Build the next big thing on blockchain.', date: '2026-11-12', location: 'Karachi', image_url: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800', price: 0, capacity: 150, booked: 150 },
  { id: 5, title: 'Design Workshop', description: 'UI/UX design masterclass.', date: '2026-07-25', location: 'Online', image_url: 'https://images.unsplash.com/photo-1559028012-481c04fa702d?w=800', price: 800, capacity: 100, booked: 33 },
  { id: 6, title: 'Cloud Native Meetup', description: 'Docker, Kubernetes, and cloud tech.', date: '2026-12-08', location: 'Karachi', image_url: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800', price: 300, capacity: 250, booked: 110 },
]

export default function EventDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, isSignedIn } = useUser()
  const [event, setEvent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [booking, setBooking] = useState(null)
  const [ticketCount, setTicketCount] = useState(0)
  const [showQR, setShowQR] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const ev = MOCK_EVENTS.find(e => e.id === Number(id))
    if (ev) {
      setEvent(ev)
      fetchTicketCount()
      if (isSignedIn) checkExistingBooking()
    }
    setLoading(false)
  }, [id, isSignedIn])

  async function fetchTicketCount() {
    try {
      const { data } = await supabase
        .from('bookings')
        .select('id', { count: 'exact' })
        .eq('event_id', Number(id))
      if (data) setTicketCount(data.length)
    } catch { /* ignore */ }
  }

  async function checkExistingBooking() {
    try {
      const { data } = await supabase
        .from('bookings')
        .select('*')
        .eq('event_id', Number(id))
        .eq('user_id', user?.id)
        .single()
      if (data) {
        setBooking(data)
        setShowQR(true)
      }
    } catch { /* no booking */ }
  }

  async function handleBooking() {
    if (!isSignedIn) {
      alert('Please sign in to book a ticket.')
      return
    }
    if (!user?.id) return

    const ticketData = `${event.title}-${user.id}-${Date.now()}`
    const qrData = JSON.stringify({ eventId: event.id, userId: user.id, ticket: ticketData })

    try {
      const { data, error } = await supabase
        .from('bookings')
        .insert([{ event_id: Number(id), user_id: user.id, ticket_qr: ticketData }])
        .select()
        .single()

      if (error) {
        setBooking({ id: Date.now(), event_id: Number(id), user_id: user.id, ticket_qr: ticketData })
      } else {
        setBooking(data)
      }
      setShowQR(true)
      setTicketCount(prev => prev + 1)
    } catch {
      setBooking({ id: Date.now(), event_id: Number(id), user_id: user.id, ticket_qr: ticketData })
      setShowQR(true)
      setTicketCount(prev => prev + 1)
    }
  }

  function handleCopy() {
    if (booking?.ticket_qr) {
      navigator.clipboard.writeText(booking.ticket_qr)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-500">Loading...</div>
  if (!event) return <div className="min-h-screen flex items-center justify-center text-gray-500">Event not found.</div>

  const isSoldOut = event.booked >= event.capacity

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="relative h-72 md:h-96">
        <img src={event.image_url} alt={event.title} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
        <button onClick={() => navigate(-1)} className="absolute top-6 left-6 bg-white/20 backdrop-blur-sm text-white p-2 rounded-full hover:bg-white/30 transition">
          <MdArrowBack size={24} />
        </button>
      </div>

      <div className="max-w-4xl mx-auto px-6 -mt-20 relative z-10">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">{event.title}</h1>
          <div className="flex flex-wrap gap-4 text-gray-600 mb-6">
            <span className="flex items-center gap-2"><MdDateRange size={20} /> {new Date(event.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
            <span className="flex items-center gap-2"><MdLocationOn size={20} /> {event.location}</span>
            <span className="flex items-center gap-2"><MdEventSeat size={20} /> {event.capacity - ticketCount || event.capacity - event.booked} of {event.capacity} available</span>
          </div>

          <div className="w-full bg-gray-200 rounded-full h-3 mb-6">
            <div className="bg-blue-600 h-3 rounded-full" style={{ width: `${((ticketCount || event.booked) / event.capacity) * 100}%` }}></div>
          </div>

          <p className="text-gray-700 text-lg mb-8 leading-relaxed">{event.description}</p>

          <div className="flex items-center justify-between p-6 bg-gray-50 rounded-xl mb-6">
            <div>
              <p className="text-sm text-gray-500">Ticket Price</p>
              <p className="text-3xl font-bold text-blue-600">{event.price === 0 ? 'Free' : `PKR ${event.price.toLocaleString()}`}</p>
            </div>
            {!showQR ? (
              <button
                onClick={handleBooking}
                disabled={isSoldOut}
                className={`px-8 py-3 rounded-xl text-lg font-semibold transition ${isSoldOut ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 text-white'}`}
              >
                {isSoldOut ? 'Sold Out' : 'Book Now'}
              </button>
            ) : (
              <div className="flex items-center gap-2 text-green-600 font-semibold">
                <MdCheck size={24} />
                Ticket Booked
              </div>
            )}
          </div>

          {showQR && (
            <div className="border-2 border-dashed border-blue-200 rounded-xl p-6 bg-blue-50">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 text-center">Your Ticket</h3>
              <div className="flex flex-col items-center gap-4">
                <div className="bg-white p-4 rounded-xl shadow">
                  <QRCodeSVG value={booking?.ticket_qr || 'booked'} size={180} />
                </div>
                <p className="text-sm text-gray-500 text-center">Show this QR code at the event entrance for validation.</p>
                <button onClick={handleCopy} className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800 transition">
                  {copied ? <><MdCheck /> Copied!</> : <><MdContentCopy /> Copy Ticket ID</>}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
