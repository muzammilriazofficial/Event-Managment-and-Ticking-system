import { Link } from 'react-router-dom'
import { SignedIn, SignedOut, SignInButton, UserButton } from '@clerk/clerk-react'
import { MdEvent, MdDashboard } from 'react-icons/md'

export default function Navbar() {
  return (
    <nav className="bg-gray-900 text-white px-6 py-4 flex items-center justify-between shadow-lg">
      <Link to="/" className="flex items-center gap-2 text-xl font-bold">
        <MdEvent className="text-blue-400" size={28} />
        EventHub
      </Link>
      <div className="flex items-center gap-6">
        <Link to="/" className="hover:text-blue-400 transition">Events</Link>
        <SignedIn>
          <Link to="/dashboard" className="flex items-center gap-1 hover:text-blue-400 transition">
            <MdDashboard size={18} />
            Dashboard
          </Link>
          <UserButton afterSignOutUrl="/" />
        </SignedIn>
        <SignedOut>
          <SignInButton mode="modal">
            <button className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg text-sm font-medium transition">
              Sign In
            </button>
          </SignInButton>
        </SignedOut>
      </div>
    </nav>
  )
}
