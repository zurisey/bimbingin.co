import { useState, useEffect, lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";
import { supabase } from "./lib/supabase";
import { ToastProvider } from "./components/ui/Toast";
import { PageSuspenseFallback } from "./components/ui/Skeleton";

import Layout from "./components/Layout";
import UserLayout from "./components/UserLayout";
import Home from "./pages/Home";

// Lazy-loaded routes untuk performa & code splitting
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const TentangKami = lazy(() => import("./pages/TentangKami"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const DashHome = lazy(() => import("./pages/dashboard/DashboardPages").then((m) => ({ default: m.DashHome })));
const DashSearch = lazy(() => import("./pages/dashboard/DashboardPages").then((m) => ({ default: m.DashSearch })));
const DashChat = lazy(() => import("./pages/dashboard/DashboardPages").then((m) => ({ default: m.DashChat })));
const DashHistory = lazy(() => import("./pages/dashboard/DashboardPages").then((m) => ({ default: m.DashHistory })));
const DashProfile = lazy(() => import("./pages/dashboard/DashboardPages").then((m) => ({ default: m.DashProfile })));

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
      <div className="h-screen w-full flex flex-col items-center justify-center bg-bimbingin-beige animate-fade-in">
        <img
          src="/images/logo.png"
          alt="bimbingin.co"
          className="w-16 h-16 object-contain mb-5 animate-pulse-soft"
        />
        <div className="w-11 h-11 border-[3px] border-bimbingin-card border-t-bimbingin-dark rounded-full animate-spin-calm mb-4" />
        <p className="text-sm font-bold text-bimbingin-dark animate-pulse-soft">Memuat bimbingin.co...</p>
      </div>
    );
  }

  return (
    <ToastProvider>
      <BrowserRouter>
        <Suspense fallback={<PageSuspenseFallback />}>
          <Routes>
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
        </Suspense>
      </BrowserRouter>
    </ToastProvider>
  );
}
