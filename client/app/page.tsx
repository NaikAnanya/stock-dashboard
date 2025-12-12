// client/app/page.tsx
"use client";

import React, { useEffect, useState } from "react";
import useSocket from "../lib/useSocket";
import Navbar from "../components/navbar";
import SubscriptionPanel from "../components/SubscriptionPanel";
import LivePrices from "../components/LivePrices";
import "./globals.css";

type PriceUpdate = { ticker: string; price: number };

export default function Page() {
  // socketRef comes from lib/useSocket (singleton client-side socket)
  const socketRef = useSocket();

  const [email, setEmail] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [supported, setSupported] = useState<string[]>([]);
  const [subscriptions, setSubscriptions] = useState<string[]>([]);
  const [prices, setPrices] = useState<Record<string, number>>({});
  const [history, setHistory] = useState<Record<string, number[]>>({});
  const [lastUpdated, setLastUpdated] = useState<Record<string, number>>({});

  // attach socket listeners when socketRef becomes available
  useEffect(() => {
    const socket = socketRef.current;
    if (!socket) return;

    // Handlers
    const onSupported = (list: string[]) => {
      console.log("Received supported tickers:", list);
      if (Array.isArray(list)) setSupported(list);
    };

    const onPrice = (p: PriceUpdate) => {
      handlePrice(p.ticker, p.price);
    };

    const onPrices = (arr: PriceUpdate[]) => {
      if (!Array.isArray(arr)) return;
      arr.forEach((u) => handlePrice(u.ticker, u.price));
    };

    const onConnect = () => {
      console.log("Socket connected:", socket.id);
    };

    const onConnectError = (err: any) => {
      console.error("Socket connect_error:", err);
    };

    const onLoginSuccess = (message: string) => {
      console.log("Login successful:", message);
      setIsLoggingIn(false);
      setLoggedIn(true);
      setLoginError("");
    };

    const onLoginError = (error: string) => {
      console.error("Login error:", error);
      setIsLoggingIn(false);
      setLoginError(error);
    };

    const onAuthError = (error: string) => {
      console.error("Authentication error:", error);
      setIsLoggingIn(false);
      setLoginError("You must be logged in to perform this action");
      // Log out the user if they're not properly authenticated
      handleLogout();
    };

    // Register listeners
    socket.on("connect", onConnect);
    socket.on("connect_error", onConnectError);
    socket.on("supported", onSupported);
    socket.on("price", onPrice);
    socket.on("prices", onPrices);
    socket.on("loginSuccess", onLoginSuccess);
    socket.on("loginError", onLoginError);
    socket.on("authError", onAuthError);

    // cleanup on unmount / socket change
    return () => {
      socket.off("connect", onConnect);
      socket.off("connect_error", onConnectError);
      socket.off("supported", onSupported);
      socket.off("price", onPrice);
      socket.off("prices", onPrices);
      socket.off("loginSuccess", onLoginSuccess);
      socket.off("loginError", onLoginError);
      socket.off("authError", onAuthError);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [socketRef.current]);

  function handlePrice(ticker: string, price: number) {
    setPrices((p) => ({ ...p, [ticker]: price }));
    setLastUpdated((l) => ({ ...l, [ticker]: Date.now() }));
    setHistory((h) => {
      const copy = { ...h };
      const arr = (copy[ticker] || []).slice(-59);
      arr.push(price);
      copy[ticker] = arr;
      return copy;
    });
  }

  function validateEmail(email: string): boolean {
    // Check if email ends with @gmail.com
    return email.endsWith("@gmail.com") && email.length > 10;
  }

  function submitLogin(e?: React.FormEvent) {
    e?.preventDefault?.();
    if (!email) {
      setLoginError("Enter email");
      return;
    }
    
    if (!validateEmail(email)) {
      setLoginError("Email must be a valid Gmail address (@gmail.com)");
      return;
    }
    
    console.log("Attempting to log in with email:", email);
    setIsLoggingIn(true);
    setLoginError("");
    
    // Add a timeout to reset the loading state if no response
    const timeout = setTimeout(() => {
      setIsLoggingIn(false);
      setLoginError("Login timeout. Please try again.");
    }, 10000);
    
    socketRef.current?.emit("login", email);
    
    // Clear timeout when component unmounts or when login succeeds/fails
    return () => clearTimeout(timeout);
  }

  function toggle(ticker: string) {
    const isSub = subscriptions.includes(ticker);
    if (isSub) {
      socketRef.current?.emit("unsubscribe", ticker);
      setSubscriptions((s) => s.filter((x) => x !== ticker));
    } else {
      socketRef.current?.emit("subscribe", ticker);
      setSubscriptions((s) => [...s, ticker]);
    }
  }

  function handleLogout() {
    console.log("Logging out");
    setLoggedIn(false);
    setEmail("");
    setLoginError("");
    setIsLoggingIn(false);
    setSubscriptions([]);
    setPrices({});
    setHistory({});
    setLastUpdated({});
    setSupported([]);
    // optionally emit logout to server
  }

  return (
    <div style={{ maxWidth: 1200, margin: "24px auto", padding: 12 }}>
      <Navbar email={loggedIn ? email : null} onLogout={handleLogout} />

      {/* Only show the main content if the user is logged in */}
      {loggedIn ? (
        <main style={{ display: "grid", gridTemplateColumns: "320px 1fr", gap: 16 }}>
          <SubscriptionPanel supported={supported} subscriptions={subscriptions} prices={prices} toggle={toggle} />
          <LivePrices subscriptions={subscriptions} prices={prices} history={history} lastUpdated={lastUpdated} />
        </main>
      ) : (
        <div style={{ 
          textAlign: "center", 
          padding: "60px 40px", 
          background: "linear-gradient(135deg, #dbeafe 0%, #eff6ff 100%)",
          borderRadius: "12px",
          boxShadow: "0 4px 6px rgba(0, 0, 0, 0.05)",
          border: "1px solid #bfdbfe"
        }}>
          <div style={{ fontSize: "4rem", marginBottom: "20px" }}>📊</div>
          <h2 style={{ 
            color: "#1e40af",
            fontSize: "2rem",
            margin: "0 0 16px 0"
          }}>
            Welcome to Stock Dashboard
          </h2>
          <p style={{ 
            fontSize: "1.2rem",
            color: "#374151",
            maxWidth: "600px",
            margin: "0 auto 24px auto",
            lineHeight: "1.6"
          }}>
            Track real-time stock prices, create custom watchlists, and stay ahead of market movements with our intuitive dashboard.
          </p>
          <div style={{ 
            display: "flex", 
            justifyContent: "center", 
            gap: "20px", 
            flexWrap: "wrap",
            marginTop: "30px"
          }}>
            <div style={{ 
              backgroundColor: "white", 
              padding: "20px", 
              borderRadius: "10px", 
              width: "180px",
              boxShadow: "0 2px 4px rgba(0, 0, 0, 0.05)"
            }}>
              <div style={{ fontSize: "2rem", marginBottom: "10px" }}>⚡</div>
              <h3 style={{ margin: "0 0 8px 0", color: "#2563eb" }}>Real-time Data</h3>
              <p style={{ fontSize: "0.9rem", color: "#6b7280" }}>Live price updates every second</p>
            </div>
            <div style={{ 
              backgroundColor: "white", 
              padding: "20px", 
              borderRadius: "10px", 
              width: "180px",
              boxShadow: "0 2px 4px rgba(0, 0, 0, 0.05)"
            }}>
              <div style={{ fontSize: "2rem", marginBottom: "10px" }}>📋</div>
              <h3 style={{ margin: "0 0 8px 0", color: "#2563eb" }}>Custom Watchlists</h3>
              <p style={{ fontSize: "0.9rem", color: "#6b7280" }}>Track your favorite stocks</p>
            </div>
            <div style={{ 
              backgroundColor: "white", 
              padding: "20px", 
              borderRadius: "10px", 
              width: "180px",
              boxShadow: "0 2px 4px rgba(0, 0, 0, 0.05)"
            }}>
              <div style={{ fontSize: "2rem", marginBottom: "10px" }}>📈</div>
              <h3 style={{ margin: "0 0 8px 0", color: "#2563eb" }}>Visual Analytics</h3>
              <p style={{ fontSize: "0.9rem", color: "#6b7280" }}>Interactive price charts</p>
            </div>
          </div>
          
          {/* Login Form */}
          <div style={{ 
            marginTop: "40px", 
            padding: "30px", 
            backgroundColor: "white",
            borderRadius: "12px",
            boxShadow: "0 4px 6px rgba(0, 0, 0, 0.05)",
            maxWidth: "500px",
            margin: "40px auto 0 auto"
          }}>
            <h3 style={{ 
              color: "#1e40af", 
              margin: "0 0 20px 0",
              fontSize: "1.5rem"
            }}>
              Sign In to Get Started
            </h3>
            <form onSubmit={submitLogin} style={{ 
              display: "flex", 
              flexDirection: "column", 
              gap: "16px",
              alignItems: "center"
            }}>
              <input 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
                placeholder="Enter your Gmail address (e.g., user@gmail.com)" 
                style={{
                  padding: "12px 16px",
                  borderRadius: "8px",
                  border: "2px solid #cbd5e1",
                  outline: "none",
                  width: "100%",
                  fontSize: "1rem",
                  boxSizing: "border-box"
                }}
              />
              <button 
                type="submit"
                disabled={isLoggingIn}
                style={{
                  padding: "12px 24px",
                  backgroundColor: isLoggingIn ? "#93c5fd" : "#2563eb",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  cursor: isLoggingIn ? "not-allowed" : "pointer",
                  fontWeight: "bold",
                  fontSize: "1rem",
                  width: "100%",
                  transition: "background-color 0.2s",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "8px"
                }}
              >
                {isLoggingIn ? (
                  <>
                    <div style={{ 
                      width: "16px", 
                      height: "16px", 
                      border: "2px solid #ffffff", 
                      borderLeftColor: "transparent", 
                      borderRadius: "50%", 
                      animation: "spin 1s linear infinite" 
                    }}></div>
                    Logging in...
                  </>
                ) : (
                  "Access Dashboard"
                )}
              </button>
              {loginError && <div style={{ 
                color: "#ef4444", 
                fontSize: "0.9rem", 
                backgroundColor: "#fee2e2",
                padding: "10px",
                borderRadius: "6px",
                width: "100%",
                boxSizing: "border-box"
              }}>{loginError}</div>}
            </form>
            <div style={{ 
              marginTop: "20px", 
              fontSize: "0.9rem", 
              color: "#64748b",
              borderTop: "1px solid #e2e8f0",
              paddingTop: "20px"
            }}>
              <p style={{ margin: "0 0 8px 0" }}>🔒 Secure & private</p>
              <p style={{ margin: "0" }}>🔄 No credit card required</p>
              <p style={{ margin: "8px 0 0 0", fontStyle: "italic" }}>Note: Only Gmail addresses are accepted</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}