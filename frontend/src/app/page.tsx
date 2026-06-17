"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LandingPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [roomId, setRoomId] = useState("");
  const [password, setPassword] = useState("");

  const handleJoinOrCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !roomId.trim() || !password.trim()) return alert("Please fill out all fields!");

    const cleanRoomId = roomId.trim().toLowerCase().replace(/\s+/g, "-");
    router.push(`/room/${cleanRoomId}?username=${encodeURIComponent(username.trim())}&password=${encodeURIComponent(password.trim())}`);
  };

  return (
    <main style={{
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
        border: "1px solid #1f2937",
        boxSizing: "border-box"
      }}>
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <h1 style={{ fontSize: "1.75rem", fontWeight: "bold", color: "#ffffff", margin: "0 0 0.5rem 0" }}>
            🍔 Food Court
          </h1>
          <p style={{ color: "#9ca3af", fontSize: "0.95rem", margin: 0 }}>
            Group ordering without the chaotic texting mess.
          </p>
        </div>

        <form onSubmit={handleJoinOrCreate} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          <div>
            <label style={{ display: "block", fontSize: "0.875rem", fontWeight: "600", color: "#e5e7eb", marginBottom: "0.5rem" }}>
              Your Name
            </label>
            <input
              type="text"
              placeholder="e.g., Srikar"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              style={{
                width: "100%",
                padding: "0.75rem",
                borderRadius: "8px",
                border: "1px solid #374151",
                backgroundColor: "#1f2937",
                color: "#ffffff",
                fontSize: "1rem",
                boxSizing: "border-box"
              }}
            />
          </div>

          <div>
            <label style={{ display: "block", fontSize: "0.875rem", fontWeight: "600", color: "#e5e7eb", marginBottom: "0.5rem" }}>
              Room ID
            </label>
            <input
              type="text"
              placeholder="e.g., 123"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              style={{
                width: "100%",
                padding: "0.75rem",
                borderRadius: "8px",
                border: "1px solid #374151",
                backgroundColor: "#1f2937",
                color: "#ffffff",
                fontSize: "1rem",
                boxSizing: "border-box"
              }}
            />
          </div>

          <div>
            <label style={{ display: "block", fontSize: "0.875rem", fontWeight: "600", color: "#e5e7eb", marginBottom: "0.5rem" }}>
              Room Password
            </label>
            <input
              type="password"
              placeholder="Enter room password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{
                width: "100%",
                padding: "0.75rem",
                borderRadius: "8px",
                border: "1px solid #374151",
                backgroundColor: "#1f2937",
                color: "#ffffff",
                fontSize: "1rem",
                boxSizing: "border-box"
              }}
            />
          </div>

          <button
            type="submit"
            style={{
              width: "100%",
              backgroundColor: "#2563eb",
              color: "#ffffff",
              padding: "0.75rem",
              borderRadius: "8px",
              border: "none",
              fontSize: "1rem",
              fontWeight: "600",
              cursor: "pointer",
              marginTop: "0.5rem"
            }}
          >
            Enter Food Court Room 🚀
          </button>
        </form>
      </div>
    </main>
  );
}