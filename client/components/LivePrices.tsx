"use client";
import React from "react";

function Sparkline({data=[], ticker}:{data?:number[]; ticker: string}) {
  const w=300;  // Increased width from 160 to 300
  const h=100;  // Increased height from 36 to 100
  if(!data.length) return <svg width={w} height={h}></svg>;
  const min=Math.min(...data), max=Math.max(...data), range=max-min||1;
  const step=w/(data.length-1||1);
  const pts=data.map((v,i)=> `${i*step},${h-((v-min)/range)*h}`).join(" ");
  // Determine color based on trend
  const first = data[0] || 0;
  const last = data[data.length-1] || 0;
  const color = last >= first ? "#16a34a" : "#dc2626"; // green for up, red for down
  
  return (
    <div style={{ 
      position: "relative",
      width: "100%",
      height: h + 20  // Extra space for labels
    }}>
      {/* Min/Max labels */}
      <div style={{ 
        position: "absolute", 
        top: 0, 
        left: 0, 
        fontSize: "10px", 
        color: "#6b7280" 
      }}>
        {max.toFixed(2)}
      </div>
      <div style={{ 
        position: "absolute", 
        bottom: 0, 
        left: 0, 
        fontSize: "10px", 
        color: "#6b7280" 
      }}>
        {min.toFixed(2)}
      </div>
      
      {/* Current price label */}
      <div style={{ 
        position: "absolute", 
        top: h/2 - 10, 
        right: 0, 
        fontSize: "12px", 
        fontWeight: "bold",
        color: color,
        backgroundColor: "rgba(255, 255, 255, 0.8)",
        padding: "2px 6px",
        borderRadius: "4px"
      }}>
        {last.toFixed(2)}
      </div>
      
      {/* Chart */}
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ 
        overflow: "visible",
        marginTop: "10px"
      }}>
        {/* Grid lines */}
        <line x1="0" y1={h/2} x2={w} y2={h/2} stroke="#e5e7eb" strokeWidth="0.5" strokeDasharray="2,2" />
        <line x1="0" y1="0" x2={w} y2="0" stroke="#e5e7eb" strokeWidth="0.5" strokeDasharray="2,2" />
        <line x1="0" y1={h} x2={w} y2={h} stroke="#e5e7eb" strokeWidth="0.5" strokeDasharray="2,2" />
        
        {/* Data line */}
        <polyline 
          fill="none" 
          stroke={color} 
          strokeWidth="2" 
          points={pts} 
          vectorEffect="non-scaling-stroke"
        />
        
        {/* Data points */}
        {data.map((v, i) => {
          const x = i * step;
          const y = h - ((v - min) / range) * h;
          return (
            <circle 
              key={i} 
              cx={x} 
              cy={y} 
              r="2" 
              fill={color} 
              style={{ opacity: i === data.length - 1 ? 1 : 0.7 }}
            />
          );
        })}
      </svg>
      
      {/* Time labels */}
      <div style={{ 
        display: "flex", 
        justifyContent: "space-between", 
        fontSize: "10px", 
        color: "#6b7280",
        marginTop: "4px"
      }}>
        <span>1min ago</span>
        <span>Now</span>
      </div>
    </div>
  );
}

export default function LivePrices({ subscriptions, prices, history, lastUpdated }:
  { subscriptions:string[], prices:Record<string,number|undefined>, history:Record<string,number[]>, lastUpdated:Record<string,number|undefined> }) {
  return (
    <section style={{
      background:"linear-gradient(135deg, #f0fdfa 0%, #dcfce7 100%)",
      padding:16,
      borderRadius:12,
      boxShadow: "0 4px 6px rgba(0, 0, 0, 0.05)",
      border: "1px solid #bbf7d0"
    }}>
      <h3 style={{
        marginTop:0,
        color: "#047857",
        paddingBottom: "12px",
        borderBottom: "2px solid #6ee7b7",
        display: "flex",
        alignItems: "center",
        gap: "8px"
      }}>
        📈 Your Watchlist
      </h3>
      {subscriptions.length===0 ? (
        <div style={{
          textAlign: "center",
          padding: "40px 20px",
          color: "#64748b",
          background: "rgba(255, 255, 255, 0.7)",
          borderRadius: "8px"
        }}>
          <div style={{ fontSize: "3rem", marginBottom: "16px" }}>👀</div>
          <h4 style={{ margin: "0 0 12px 0", color: "#0f172a" }}>No subscriptions yet</h4>
          <p style={{ margin: 0 }}>Subscribe to stocks from the panel on the left to start tracking real-time prices.</p>
        </div>
      ) : (
        <div style={{
          display:"grid",
          gap:20,  // Increased gap from 16 to 20
          gridTemplateColumns:"repeat(auto-fill,minmax(320px,1fr))"  // Increased min width from 260px to 320px
        }}>
          {subscriptions.map(t => {
            const currentPrice = prices[t];
            const priceHistory = history[t] || [];
            const lastUpdate = lastUpdated[t];
            
            // Calculate price change
            let priceChange = 0;
            let priceChangePercent = 0;
            if (priceHistory.length > 1) {
              const previousPrice = priceHistory[priceHistory.length - 2];
              const latestPrice = priceHistory[priceHistory.length - 1];
              if (previousPrice && latestPrice) {
                priceChange = latestPrice - previousPrice;
                priceChangePercent = (priceChange / previousPrice) * 100;
              }
            }
            
            return (
              <div key={t} style={{
                padding:20,  // Increased padding from 16 to 20
                borderRadius:12,
                background:"linear-gradient(180deg, #ffffff 0%, #f9fafb 100%)",
                boxShadow: "0 4px 8px rgba(0, 0, 0, 0.08)",  // Enhanced shadow
                border: "1px solid #e5e7eb",
                transition: "transform 0.2s ease, box-shadow 0.2s ease"
              }}>
                <div style={{
                  display:"flex",
                  justifyContent:"space-between",
                  alignItems: "flex-start",
                  marginBottom: "16px"  // Increased margin from 12px to 16px
                }}>
                  <div>
                    <div style={{
                      fontWeight:800,
                      fontSize: "1.4rem",  // Increased font size
                      color: "#0f172a"
                    }}>
                      {t}
                    </div>
                    <div style={{
                      fontSize: "1.7rem",  // Increased font size from 1.5rem
                      fontWeight: "bold",
                      color: "#0f172a",
                      marginTop: "6px"  // Increased margin
                    }}>
                      {currentPrice !== undefined ? `$${currentPrice.toFixed(2)}` : "Loading..."}
                    </div>
                  </div>
                  {priceChange !== 0 && (
                    <div style={{
                      backgroundColor: priceChange >= 0 ? "#dcfce7" : "#fee2e2",
                      color: priceChange >= 0 ? "#166534" : "#991b1b",
                      padding: "6px 10px",  // Increased padding
                      borderRadius: "20px",
                      fontSize: "0.9rem",  // Increased font size
                      fontWeight: "600",
                      display: "flex",
                      alignItems: "center",
                      gap: "4px"
                    }}>
                      {priceChange >= 0 ? "▲" : "▼"} {Math.abs(priceChangePercent).toFixed(2)}%
                    </div>
                  )}
                </div>
                
                <div style={{ 
                  fontSize:13,  // Increased font size from 12px
                  color:"#64748b", 
                  marginBottom: "16px",  // Increased margin
                  display: "flex",
                  justifyContent: "space-between"
                }}>
                  <span>Last update:</span>
                  <span>
                    {lastUpdate ? new Date(lastUpdate).toLocaleTimeString() : "—"}
                  </span>
                </div>
                
                <div style={{ 
                  marginTop:16,  // Increased margin from 8px to 16px
                  paddingTop: "16px",  // Increased padding
                  borderTop: "1px dashed #e5e7eb"
                }}>
                  <div style={{ 
                    marginBottom: "12px",  // Increased margin
                    fontSize: "0.95rem",  // Increased font size
                    color: "#64748b",
                    fontWeight: "500"
                  }}>
                    1-Minute Price Trend
                  </div>
                  <div style={{ 
                    height: "120px",  // Increased height from 36px to 120px
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center"
                  }}>
                    <Sparkline data={priceHistory} ticker={t} />
                  </div>
                </div>
                
                {/* Additional metrics */}
                {priceHistory.length > 1 && (
                  <div style={{ 
                    marginTop: "16px",
                    paddingTop: "16px",
                    borderTop: "1px solid #e5e7eb",
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "12px"
                  }}>
                    <div style={{ 
                      backgroundColor: "#f8fafc",
                      padding: "10px",
                      borderRadius: "8px",
                      textAlign: "center"
                    }}>
                      <div style={{ 
                        fontSize: "0.85rem",
                        color: "#64748b",
                        marginBottom: "4px"
                      }}>
                        High
                      </div>
                      <div style={{ 
                        fontWeight: "bold",
                        color: "#0f172a"
                      }}>
                        ${Math.max(...priceHistory).toFixed(2)}
                      </div>
                    </div>
                    <div style={{ 
                      backgroundColor: "#f8fafc",
                      padding: "10px",
                      borderRadius: "8px",
                      textAlign: "center"
                    }}>
                      <div style={{ 
                        fontSize: "0.85rem",
                        color: "#64748b",
                        marginBottom: "4px"
                      }}>
                        Low
                      </div>
                      <div style={{ 
                        fontWeight: "bold",
                        color: "#0f172a"
                      }}>
                        ${Math.min(...priceHistory).toFixed(2)}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}