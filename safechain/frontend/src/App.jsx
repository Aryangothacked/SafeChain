import { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Suspense, lazy } from "react";
import { Toaster } from "react-hot-toast";
import { AnimatePresence } from "framer-motion";
import { WalletProvider } from "./context/WalletContext";
import Navbar from "./components/layout/Navbar";
import SplashScreen from "./components/layout/SplashScreen";

const Home = lazy(() => import("./pages/Home"));
const Report = lazy(() => import("./pages/Report"));
const Track = lazy(() => import("./pages/Track"));
const AuthLogin = lazy(() => import("./pages/AuthLogin"));
const AuthDashboardPage = lazy(() => import("./pages/AuthDashboardPage"));

export default function App() {
  const [loading, setLoading] = useState(true);

  return (
    <WalletProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "#1E2A40",
              color: "#E8EDF5",
              border: "1px solid rgba(255,255,255,0.08)",
            },
          }}
        />
        <AnimatePresence mode="wait">
          {loading && <SplashScreen finishLoading={() => setLoading(false)} />}
        </AnimatePresence>

        {!loading && (
          <>
            <Navbar />
            <Suspense fallback={
              <div style={{
                minHeight: "100vh",
                background: "#0A0E1A",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexDirection: "column",
                gap: "16px"
              }}>
                <div style={{
                  width: "40px", height: "40px",
                  border: "3px solid rgba(0,212,170,0.2)",
                  borderTop: "3px solid #00D4AA",
                  borderRadius: "50%",
                  animation: "spin 1s linear infinite"
                }} />
                <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
              </div>
            }>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/report" element={<Report />} />
                <Route path="/track" element={<Track />} />
                <Route path="/authority" element={<AuthLogin />} />
                <Route path="/authority/dashboard" element={<AuthDashboardPage />} />
                <Route path="/dashboard" element={<Navigate to="/authority/dashboard" replace />} />
                <Route path="/login" element={<Navigate to="/authority" replace />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </>
        )}
      </BrowserRouter>
    </WalletProvider>
  );
}
