import { useState } from "react";

export default function FormRegistreAdmin() {
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    securityKey: ""
  });

  const [isLoading, setIsLoading] = useState(false);
  const [focusedField, setFocusedField] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      console.log("Admin form submitted:", formData);
      alert("Admin access initiated - check console for data");
      setIsLoading(false);
    }, 2000);
  };

  const handleFocus = (fieldName) => {
    setFocusedField(fieldName);
  };

  const handleBlur = () => {
    setFocusedField("");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black flex items-center justify-center py-12 px-4 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 25% 25%, rgba(0, 255, 255, 0.1) 0%, transparent 50%),
                           radial-gradient(circle at 75% 75%, rgba(0, 100, 255, 0.1) 0%, transparent 50%)`,
        }}></div>
        <div className="absolute inset-0" style={{
          backgroundImage: `linear-gradient(rgba(0, 255, 255, 0.05) 1px, transparent 1px),
                           linear-gradient(90deg, rgba(0, 255, 255, 0.05) 1px, transparent 1px)`,
          backgroundSize: '100px 100px',
          animation: 'grid-float 15s ease-in-out infinite'
        }}></div>
      </div>

      {/* Floating particles */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 bg-cyan-400 rounded-full opacity-20 animate-ping"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${i * 0.5}s`,
              animationDuration: `${3 + Math.random() * 2}s`
            }}
          ></div>
        ))}
      </div>

      {/* Main form container */}
      <div className="max-w-md w-full relative z-10">
        <div className="bg-gray-900/90 backdrop-blur-2xl border border-cyan-500/40 rounded-3xl p-10 space-y-8 shadow-2xl shadow-cyan-500/25 relative overflow-hidden">
          
          {/* Animated border gradient */}
          <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-cyan-500/20 via-blue-500/20 to-purple-500/20 p-[2px]">
            <div className="bg-gray-900/90 backdrop-blur-2xl rounded-3xl h-full w-full"></div>
          </div>

          {/* Glowing corner accents */}
          <div className="absolute top-0 left-0 w-20 h-20 bg-gradient-to-br from-cyan-400/30 to-transparent rounded-full filter blur-xl"></div>
          <div className="absolute bottom-0 right-0 w-20 h-20 bg-gradient-to-tl from-blue-400/30 to-transparent rounded-full filter blur-xl"></div>

          {/* Header section */}
          <div className="text-center space-y-4 relative z-10">
            {/* Animated icon */}
            <div className="relative mx-auto w-20 h-20 mb-6">
              <div className="absolute inset-0 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-2xl rotate-45 animate-pulse"></div>
              <div className="absolute inset-2 bg-gray-900 rounded-xl rotate-45"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <svg className="w-10 h-10 text-cyan-400 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="text-4xl font-bold bg-gradient-to-r from-cyan-300 via-blue-400 to-cyan-300 bg-clip-text text-transparent animate-pulse">
                ADMIN REGISTRATION
              </h2>
              <div className="h-px w-32 mx-auto bg-gradient-to-r from-transparent via-cyan-500 to-transparent"></div>
              <p className="text-gray-400 text-sm font-mono">
                SECURE • ENCRYPTED • AUTHENTICATED
              </p>
            </div>
          </div>

          {/* Form section */}
          <div className="space-y-6 relative z-10">
            {/* Username field */}
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-xl blur opacity-25 group-hover:opacity-40 transition duration-300"></div>
              <div className="relative">
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  onFocus={() => handleFocus("username")}
                  onBlur={handleBlur}
                  placeholder="Enter Username"
                  required
                  className="w-full px-6 py-4 bg-black/60 border border-gray-700 rounded-xl focus:outline-none focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/20 text-white placeholder-gray-500 transition-all duration-300 font-mono backdrop-blur-sm"
                />
                <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                  <svg className={`w-5 h-5 transition-colors duration-300 ${focusedField === "username" ? "text-cyan-400" : "text-gray-600"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Password field */}
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-xl blur opacity-25 group-hover:opacity-40 transition duration-300"></div>
              <div className="relative">
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  onFocus={() => handleFocus("password")}
                  onBlur={handleBlur}
                  placeholder="Enter Password"
                  required
                  className="w-full px-6 py-4 bg-black/60 border border-gray-700 rounded-xl focus:outline-none focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/20 text-white placeholder-gray-500 transition-all duration-300 font-mono backdrop-blur-sm"
                />
                <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                  <svg className={`w-5 h-5 transition-colors duration-300 ${focusedField === "password" ? "text-cyan-400" : "text-gray-600"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Security Key field */}
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-xl blur opacity-25 group-hover:opacity-40 transition duration-300"></div>
              <div className="relative">
                <input
                  type="password"
                  name="securityKey"
                  value={formData.securityKey}
                  onChange={handleChange}
                  onFocus={() => handleFocus("securityKey")}
                  onBlur={handleBlur}
                  placeholder="Master Security Key"
                  required
                  className="w-full px-6 py-4 bg-black/60 border border-gray-700 rounded-xl focus:outline-none focus:border-cyan-500 focus:ring-4 focus:ring-cyan-500/20 text-white placeholder-gray-500 transition-all duration-300 font-mono backdrop-blur-sm"
                />
                <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                  <svg className={`w-5 h-5 transition-colors duration-300 ${focusedField === "securityKey" ? "text-cyan-400" : "text-gray-600"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Submit button */}
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-cyan-400 via-blue-500 to-cyan-400 rounded-xl blur opacity-50 group-hover:opacity-75 transition duration-300"></div>
              <button
                onClick={handleSubmit}
                disabled={isLoading}
                className="relative w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold py-4 px-6 rounded-xl transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none uppercase tracking-wider text-lg font-mono"
              >
                {isLoading ? (
                  <div className="flex items-center justify-center space-x-3">
                    <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                    <span>PROCESSING...</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center space-x-3">
                    <span>INITIALIZE ADMIN ACCESS</span>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </div>
                )}
              </button>
            </div>

            {/* Additional options */}
            <div className="text-center space-y-3">
              <div className="h-px w-full bg-gradient-to-r from-transparent via-gray-700 to-transparent"></div>
              <button className="text-cyan-400 hover:text-cyan-300 transition-colors duration-300 text-sm font-mono underline decoration-dotted">
                Need assistance? Contact System Admin
              </button>
            </div>
          </div>

          {/* Footer */}
          <div className="text-center space-y-2 relative z-10">
            <p className="text-gray-500 text-xs font-mono">
              ENCRYPTION LEVEL: AES-256 | STATUS: SECURE
            </p>
          </div>
        </div>

        {/* Scan line animation */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute w-full h-1 bg-gradient-to-r from-transparent via-cyan-500/30 to-transparent animate-pulse" style={{
            animation: 'scan 3s ease-in-out infinite'
          }}></div>
        </div>
      </div>

      <style jsx>{`
        @keyframes grid-float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        
        @keyframes scan {
          0% { top: 0%; opacity: 0; }
          50% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
      `}</style>
    </div>
  );
}