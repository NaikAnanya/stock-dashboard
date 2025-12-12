"use client";
import React from "react";

export default function Navbar({ email, onLogout }:{email?:string|null,onLogout?:()=>void}) {
  return (
    <header style={{
      display:"flex",
      justifyContent:"space-between",
      alignItems:"center",
      marginBottom:18,
      padding: "12px 20px",
      backgroundColor: "#1e40af",
      borderRadius: "8px",
      boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
      color: "white"
    }}>
      <div>
        <h1 style={{
          margin:0,
          fontSize: "1.5rem",
          fontWeight: "bold",
          display: "flex",
          alignItems: "center",
          gap: "8px"
        }}>
          📊 StockDash
        </h1>
        <div style={{
          color:"#bfdbfe",
          fontSize:13,
          marginTop: "2px"
        }}>
          Real-time Market Intelligence
        </div>
      </div>
      <div>
        {email ? (
          <div style={{
            textAlign:"right",
            display: "flex",
            alignItems: "center",
            gap: "12px"
          }}>
            <div style={{
              backgroundColor: "#3b82f6",
              padding: "6px 12px",
              borderRadius: "20px",
              fontSize: "0.9rem",
              display: "flex",
              alignItems: "center",
              gap: "6px"
            }}>
              👤 {email}
            </div>
            <button 
              onClick={onLogout}
              style={{
                padding: "6px 12px",
                backgroundColor: "#ef4444",
                color: "white",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
                fontWeight: "500"
              }}
            >
              Logout
            </button>
          </div>
        ) : null}
      </div>
    </header>
  );
}