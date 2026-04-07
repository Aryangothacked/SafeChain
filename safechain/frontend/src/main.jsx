import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

class ErrorBoundary extends React.Component {
  state = { hasError: false, error: null };
  static getDerivedStateFromError(error) { return { hasError: true, error }; }
  componentDidCatch(error, info) { console.error("App crashed:", error, info); }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ minHeight: "100vh", background: "#0A0E1A", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: "16px", fontFamily: "sans-serif" }}>
          <div style={{ color: "#FF3B57", fontSize: "40px" }}>⚠️</div>
          <h1 style={{ color: "#E8EDF5", fontSize: "20px", fontWeight: 600, margin: 0 }}>Something went wrong</h1>
          <p style={{ color: "#8B9BB4", fontSize: "14px", maxWidth: "400px", textAlign: "center" }}>
            {this.state.error?.message || "Unknown error"}
          </p>
          <button
            onClick={() => window.location.href = "/"}
            style={{ background: "#00D4AA", color: "#0A0E1A", border: "none", padding: "10px 24px", borderRadius: "8px", fontWeight: 600, cursor: "pointer", fontSize: "14px" }}
          >
            Go Home
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
