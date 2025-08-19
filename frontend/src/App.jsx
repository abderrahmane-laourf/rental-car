import React from "react";
import { Routes, Route, Link } from "react-router-dom";
import LoginPage from "./pages/AdminLayout/Login";
import Navbar from "./components/Navbar";
import { FormRegistreUser } from "./components/Auth/FormRegistreUser";
import FormRegistreAdmin from "./components/Auth/FormRegistreAdmin";
export default function App(){
  return (
    <>
      <Navbar/>
      {/* Routes */}
            <Routes>
        <Route
          path="/"
          element={
            <div className="h-screen flex items-center justify-center bg-blue-500">
              <h1 className="text-red text-4xl font-bold">
                Tailwind fonctionne ✅
              </h1>
            </div>
          }
        />
        <Route path="/login" element={<LoginPage />} />
    <Route path="/register-user" element={<FormRegistreUser />} />
<Route path="/register-admin" element={<FormRegistreAdmin />} />

      </Routes>
    </>
  );
}
