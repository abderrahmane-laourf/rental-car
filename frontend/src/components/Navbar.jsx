import { useState } from "react";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="bg-gray-900 text-white shadow-md fixed w-full z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo / Brand Name */}
          <div className="flex-shrink-0 font-bold text-xl text-purple-400">
            Car Agency
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex space-x-6">
            <a href="/home" className="hover:text-purple-400 transition-colors">Home</a>
            <a href="/about" className="hover:text-purple-400 transition-colors">About</a>
            <a href="/booking" className="hover:text-purple-400 transition-colors">Booking</a>
            <a href="/login" className="hover:text-purple-400 transition-colors">Login</a>
            <a href="/register" className="hover:text-purple-400 transition-colors">Register</a>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="focus:outline-none text-gray-300 hover:text-purple-400"
            >
              {isOpen ? (
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-gray-800/90 backdrop-blur-sm px-2 pt-2 pb-4 space-y-1">
          <a href="/home" className="block px-3 py-2 rounded-md hover:bg-purple-500/20">Home</a>
          <a href="/about" className="block px-3 py-2 rounded-md hover:bg-purple-500/20">About</a>
          <a href="/booking" className="block px-3 py-2 rounded-md hover:bg-purple-500/20">Booking</a>
          <a href="/login" className="block px-3 py-2 rounded-md hover:bg-purple-500/20">Login</a>
          <a href="/register" className="block px-3 py-2 rounded-md hover:bg-purple-500/20">Register</a>
        </div>
      )}
    </nav>
  );
}
