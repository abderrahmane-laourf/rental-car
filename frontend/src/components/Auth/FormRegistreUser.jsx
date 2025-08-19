import { useState } from "react";
import { Link } from "react-router-dom";

export function FormRegistreUser() {
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: ""
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("User form submitted:", formData);
    alert("User registration initiated - check console for data");
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      <form 
        onSubmit={handleSubmit} 
        className="max-w-sm mx-auto p-8 bg-gray-900/80 rounded-2xl space-y-6 shadow-2xl shadow-purple-500/20 relative overflow-hidden"
      >
        <h2 className="text-3xl font-bold text-white text-center">USER REGISTER</h2>
        <p className="text-gray-400 text-sm text-center">Join the future of car rental</p>

        <div className="space-y-4">
          <div>
            <label className="block text-sm text-purple-300 mb-1">Username</label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="Enter your username"
              className="w-full px-4 py-2 rounded-lg bg-black/50 text-white border border-gray-700 focus:outline-none focus:border-purple-500"
            />
          </div>

          <div>
            <label className="block text-sm text-purple-300 mb-1">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="user@future.com"
              className="w-full px-4 py-2 rounded-lg bg-black/50 text-white border border-gray-700 focus:outline-none focus:border-purple-500"
            />
          </div>

          <div>
            <label className="block text-sm text-purple-300 mb-1">Password</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Create secure password"
              className="w-full px-4 py-2 rounded-lg bg-black/50 text-white border border-gray-700 focus:outline-none focus:border-purple-500"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 rounded-lg transition-all"
          >
            Create Account
          </button>
        </div>

        <p className="text-center text-gray-300 text-sm mt-4">
          Already have an account?{" "}
          <Link to="/login" className="text-blue-400 underline hover:text-blue-300">
            Sign in here
          </Link>
        </p>
      </form>
    </div>
  );
}
