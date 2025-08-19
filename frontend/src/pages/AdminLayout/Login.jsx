import React, { useState } from "react";
import { AuthLayout } from "../../Layout/AuthLayout";
import Navbar from "../../components/Navbar";

export default function LoginPage() {
  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("User login submitted:", formData);
    alert("User login submitted! Check console.");
  };

  return (
    <>
      <Navbar />

      <AuthLayout>
        <div className="min-h-screen flex items-center justify-center">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-sm p-8 bg-gray-900/90 backdrop-blur-xl border border-purple-500/30 rounded-2xl space-y-6 shadow-2xl shadow-purple-500/20"
          >
            <h2 className="text-3xl font-bold text-white text-center mb-4">
              User Login
            </h2>

            {/* Email */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-purple-300">
                Email
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="user@example.com"
                className="w-full px-4 py-3 bg-black/50 border border-gray-700 rounded-lg focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 text-white placeholder-gray-500 transition-all duration-300"
              />
            </div>

            {/* Password */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-purple-300">
                Password
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                className="w-full px-4 py-3 bg-black/50 border border-gray-700 rounded-lg focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 text-white placeholder-gray-500 transition-all duration-300"
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold py-3 rounded-lg hover:from-purple-500 hover:to-pink-500 transform hover:scale-105 transition-all duration-300 shadow-lg shadow-purple-500/30"
            >
              Login
            </button>
            <div className="flex justify-center mt-4 space-x-4">
  <a
    href="/register-admin"
    className="text-sm text-cyan-400 hover:text-cyan-300 font-medium transition-colors duration-200"
  >
    registre Admin
  </a>
  <a
    href="/register-user"
    className="text-sm text-purple-400 hover:text-purple-300 font-medium transition-colors duration-200"
  >
   Registre User
  </a>
</div>

          </form>


        </div>
      </AuthLayout>
    </>
  );
}
