import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";
import { supabase } from "./lib/supabase";
import { ToastProvider } from "./components/ui/Toast";

import Layout from "./components/Layout";
import UserLayout from "./components/UserLayout";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import TentangKami from "./pages/TentangKami";
import AdminDashboard from "./pages/AdminDashboard";
import Demo from "./pages/Demo";

import { DashHome, DashSearch, DashChat, DashHistory, DashProfile } from "./pages/dashboard/DashboardPages";

export default function App() {
  const [session, setSession] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const validateSession = async () => {
      try {
        const { data: { session: currentSession }, error: sessionError } = await supabase.auth.getSession();

        if (sessionError) {
          console.error("Supabase Auth Error:", sessionError.message);
          if (isMounted) setSession(null);
          return;
        }

        if (currentSession && isMounted) {
          setSession(currentSession);
        } else if (isMounted) {
          setSession(null);
        }
      } catch (error) {
        console.error("Unexpected Session Error:", error);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    validateSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
      if (_event === 'SIGNED_OUT') {
        if (isMounted) setSession(null);
      } else if (newSession) {
        if (isMounted) setSession(newSession);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  if (isLoading) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-bimbingin-beige">
        <div className="w-12 h-12 border-4 border-bimbingin-card border-t-bimbingin-dark rounded-full animate-spin mb-4"></div>
        <p className="text-sm font-bold text-bimbingin-dark animate-pulse-soft">Memuat bimbingin.co...</p>
      </div>
    );
  }

  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/preview" element={<Demo />} />
          <Route element={<Layout><Outlet /></Layout>}>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={session ? <Navigate to="/app/home" replace /> : <Login />} />
            <Route path="/register" element={session ? <Navigate to="/app/home" replace /> : <Register />} />
            <Route path="/tentang-kami" element={<TentangKami />} />
          </Route>

          <Route path="/app" element={session ? <UserLayout /> : <Navigate to="/login" replace />}>
            <Route index element={<Navigate to="/app/home" replace />} />
            <Route path="home" element={<DashHome />} />
            <Route path="search" element={<DashSearch />} />
            <Route path="chat" element={<DashChat />} />
            <Route path="history" element={<DashHistory />} />
            <Route path="profile" element={<DashProfile />} />
          </Route>

          <Route path="/admin" element={session ? <AdminDashboard /> : <Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}
