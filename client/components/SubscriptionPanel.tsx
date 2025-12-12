"use client";
import React from "react";

export default function SubscriptionPanel({ supported, subscriptions, prices, toggle }:
  { supported:string[], subscriptions:string[], prices:Record<string,number|undefined>, toggle:(t:string)=>void }) {
  return (
    <aside style={{
      background:"linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)",
      padding:16,
      borderRadius:12,
      boxShadow: "0 4px 6px rgba(0, 0, 0, 0.05)",
      border: "1px solid #bae6fd"
    }}>
      <h3 style={{
        marginTop:0,
        color: "#0369a1",
        paddingBottom: "12px",
        borderBottom: "2px solid #7dd3fc"
      }}>
        📋 Supported Stocks
      </h3>
      {supported.length===0 ? (
        <div style={{
          textAlign: "center",
          padding: "20px",
          color: "#64748b",
          fontStyle: "italic"
        }}>
          Waiting for server...
        </div>
      ) : (
        supported.map(t => {
          const isSubscribed = subscriptions.includes(t);
          const currentPrice = prices[t];
          
          return (
            <div key={t} style={{
              display:"flex",
              justifyContent:"space-between",
              alignItems:"center",
              padding:"12px 8px",
              borderBottom:"1px solid #bae6fd",
              backgroundColor: isSubscribed ? "rgba(59, 130, 246, 0.1)" : "transparent",
              borderRadius: "6px",
              margin: "4px 0"
            }}>
              <div>
                <div style={{
                  fontWeight:700,
                  color: isSubscribed ? "#1d4ed8" : "#0f172a"
                }}>
                  {t}
                </div>
                <div style={{
                  color: currentPrice !== undefined ? 
                    (currentPrice >= 100 ? "#16a34a" : "#dc2626") : 
                    "#64748b",
                  fontSize:13,
                  fontWeight: "500"
                }}>
                  {currentPrice !== undefined ? `$${currentPrice.toFixed(2)}` : "—"}
                </div>
              </div>
              <button 
                onClick={()=>toggle(t)} 
                style={{
                  padding:"8px 14px",
                  borderRadius:8,
                  border: "none",
                  cursor: "pointer",
                  fontWeight: "600",
                  transition: "all 0.2s ease",
                  backgroundColor: isSubscribed ? "#ef4444" : "#10b981",
                  color: "white"
                }}
              >
                {isSubscribed ? "❌ Unsubscribe" : "✅ Subscribe"}
              </button>
            </div>
          );
        })
      )}
    </aside>
  );
}