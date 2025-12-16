// src/components/Navbar.jsx
import { Link } from 'react-router-dom'

export default function Navbar() {
  return (
    <nav className="bg-gradient-to-r from-blue-600 to-purple-700 text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <h1 className="text-2xl font-bold tracking-tight">
            Smart Resume Analyzer
          </h1>

          <div className="flex space-x-2">
            <Link
              to="/"
              className="px-5 py-5 rounded-lg bg-white text-blue-600 font-medium hover:bg-gray-100 transition shadow-md"
            >
              Home
            </Link>
            <Link
              to="/about"
              className="px-5 py-5 rounded-lg bg-white/20 hover:bg-white/30 backdrop-blur transition font-medium"
            >
              About
            </Link>
            <Link
              to="/profile"
              className="px-5 py-2.5 rounded-lg bg-white/20 hover:bg-white/30 backdrop-blur transition font-medium"
            >
              Profile
            </Link>
          </div>
        </div>
      </div>
    </nav>
  )
}