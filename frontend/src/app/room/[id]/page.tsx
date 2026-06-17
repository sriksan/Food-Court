"use client";

import { useState, use } from "react";
import { useSearchParams } from "next/navigation";
import { useWebSocket } from "@/hooks/useWebSocket";

export default function RoomPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: roomId } = use(params);
  const searchParams = useSearchParams();
  const [username] = useState(() => searchParams.get("username") || `Guest_${Math.floor(Math.random() * 1000)}`);
  const password = searchParams.get("password") || "";
  
  const { roomState, addItem, error } = useWebSocket(roomId, username, password);
  const [restaurant, setRestaurant] = useState("");
  const [itemName, setItemName] = useState("");

  const handleAddItemSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!restaurant.trim() || !itemName.trim()) return;
    addItem(restaurant.trim(), itemName.trim());
    setRestaurant("");
    setItemName("");
  };

  if (error) {
    return (
      <div style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        backgroundColor: "#000000",
        padding: "1rem",
        boxSizing: "border-box",
        fontFamily: "system-ui, sans-serif"
      }}>
        <div style={{
          backgroundColor: "#111827",
          padding: "2rem",
          borderRadius: "16px",
          boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.5)",
          width: "100%",
          maxWidth: "400px",
          border: "1px solid #ef4444",
          boxSizing: "border-box",
          textAlign: "center"
        }}>
          <h2 style={{ fontSize: "1.5rem", fontWeight: "bold", color: "#ef4444", margin: "0 0 1rem 0" }}>
            Connection Error
          </h2>
          <p style={{ color: "#d1d5db", fontSize: "0.95rem", marginBottom: "1.5rem", lineHeight: "1.5" }}>
            {error}
          </p>
          <button
            onClick={() => window.location.href = "/"}
            style={{
              backgroundColor: "#2563eb",
              color: "#ffffff",
              padding: "0.75rem 1.5rem",
              borderRadius: "8px",
              border: "none",
              fontSize: "1rem",
              fontWeight: "600",
              cursor: "pointer",
              transition: "background-color 0.2s"
            }}
            onMouseOver={(e) => (e.currentTarget.style.backgroundColor = "#1d4ed8")}
            onMouseOut={(e) => (e.currentTarget.style.backgroundColor = "#2563eb")}
          >
            Go Back Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ 
      padding: "1.5rem", 
      maxWidth: "1200px", 
      margin: "0 auto", 
      minHeight: "100vh",
      backgroundColor: "#000000",
      color: "#ffffff",
      fontFamily: "system-ui, sans-serif",
      boxSizing: "border-box"
    }}>
      {/* Header section */}
      <header style={{ marginBottom: "1.5rem", borderBottom: "1px solid #1f2937", paddingBottom: "1rem" }}>
        <h1 style={{ fontSize: "1.5rem", fontWeight: "bold", margin: "0 0 0.25rem 0", color: "#ffffff" }}>
          🛒 Room: <span style={{ color: "#ffffff" }}>{roomId}</span>
        </h1>
        <p style={{ margin: 0, color: "#9ca3af", fontSize: "0.875rem" }}>
          Logged in as: <strong style={{ color: "#ffffff" }}>{username}</strong>
        </p>
      </header>

      {/* Responsive Item Input Form Panel */}
      <section style={{ marginBottom: "2rem" }}>
        <form onSubmit={handleAddItemSubmit} style={{ 
          display: "flex", 
          flexDirection: "column", 
          gap: "10px",
          backgroundColor: "#111827",
          padding: "1.25rem",
          borderRadius: "16px",
          border: "1px solid #1f2937"
        }}>
          <h2 style={{ fontSize: "1rem", fontWeight: "600", color: "#ffffff", margin: "0 0 0.5rem 0" }}>Add an Item</h2>
          
          <div style={{
            display: "flex",
            flexDirection: "inherit",
            gap: "10px",
            flexWrap: "wrap"
          }} className="form-inputs-wrapper">
            <input 
              placeholder="Where from? (e.g., Taco Bell)" 
              value={restaurant} 
              onChange={e => setRestaurant(e.target.value)} 
              style={{
                flex: "1 1 50px",
                padding: "0.75rem",
                borderRadius: "8px",
                border: "1px solid #374151", 
                backgroundColor: "#1f2937",
                color: "#ffffff",
                fontSize: "1rem"
              }}
            />
            <input 
              placeholder="What item? (e.g., Chalupa Supreme)" 
              value={itemName} 
              onChange={e => setItemName(e.target.value)} 
              style={{
                flex: "1 1 50px",
                padding: "0.75rem",
                borderRadius: "8px",
                border: "1px solid #374151",
                backgroundColor: "#1f2937",
                color: "#ffffff",
                fontSize: "1rem"
              }}
            />
            <button 
              type="submit" 
              style={{ 
                padding: "0.75rem 1.5rem", 
                backgroundColor: "#2563eb", 
                color: "#fff", 
                border: "none", 
                borderRadius: "8px",
                fontWeight: "600",
                fontSize: "1rem",
                cursor: "pointer",
                transition: "background-color 0.2s"
              }}
              onMouseOver={(e) => (e.currentTarget.style.backgroundColor = "#1d4ed8")}
              onMouseOut={(e) => (e.currentTarget.style.backgroundColor = "#2563eb")}
            >
              Add to Cart
            </button>
          </div>
        </form>
      </section>

      {/* Global CSS Injector for mobile-responsiveness breakpoints */}
      <style>{`
        @media (min-width: 640px) {
          .form-inputs-wrapper { flex-direction: row !important; }
          .cart-grid { grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)) !important; }
        }
      `}</style>

      {/* The Core Grid UI: Grouped by Person */}
      <div 
        className="cart-grid" 
        style={{ 
          display: "grid", 
          gridTemplateColumns: "1fr", 
          gap: "16px" 
        }}
      >
        {roomState && Object.entries(roomState.sharedCart).map(([person, items]) => (
          <div 
            key={person} 
            style={{ 
              border: "1px solid #1f2937", 
              padding: "1.25rem", 
              borderRadius: "12px",
              backgroundColor: "#111827",
              boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.2)"
            }}
          >
            <h3 style={{ 
              margin: "0 0 10px 0",
              fontSize: "1.1rem",
              fontWeight: "600",
              borderBottom: "2px solid #1f2937", 
              paddingBottom: "8px",
              display: "flex",
              justifyContent: "space-between",
              color: "#ffffff"
            }}>
              <span>{person === username ? "🛒 You" : `👤 ${person}`}</span>
              <span style={{ fontSize: "0.85rem", color: "#9ca3af", fontWeight: "normal" }}>
                {items.length} {items.length === 1 ? "item" : "items"}
              </span>
            </h3>
            
            {items.length === 0 ? (
              <p style={{ color: "#6b7280", fontSize: "0.9rem", margin: "10px 0 0 0" }}>No items chosen yet.</p>
            ) : (
              <ul style={{ paddingLeft: "0", listStyle: "none", margin: "0" }}>
                {items.map((item) => (
                  <li 
                    key={item.id} 
                    style={{ 
                      padding: "8px 0", 
                      borderBottom: "1px solid #1f2937", 
                      fontSize: "0.95rem",
                      display: "flex",
                      flexDirection: "column"
                    }}
                  >
                    <span style={{ fontSize: "0.75rem", color: "#3b82f6", fontWeight: "700", textTransform: "uppercase" }}>
                      {item.restaurant}
                    </span>
                    <span style={{ color: "#e5e7eb", marginTop: "2px" }}>
                      {item.itemName}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}