# 🍔 Food Court - Real-Time Group Ordering Platform

A lightweight, real-time group ordering platform designed to eliminate the friction of chaotic group texts when ordering takeout or coffee with friends. 

Instead of locking everyone into a single restaurant or grouping items by vendor, **Food Court** uses a user-centric data structure and UI. One person hosts a "room" and shares the link. Anyone who joins can choose a restaurant of their choice and drop items into their own individual cart profile, visible to everyone in real-time.

---

## 🏗️ Tech Stack & Architecture

- **Backend:** Go (Golang) using native concurrency primitives (`sync.RWMutex`) and battle-tested WebSockets (`github.com/gorilla/websocket`). Built purely in-memory—no heavy database configurations required for local setups.
- **Frontend:** Next.js (React) utilizing the App Router, TypeScript, and native WebSockets.
- **UI Design:** Sleek, unified Dark Mode theme designed mobile-first so your friends can easily interact with the app from their phones.

---

## 📁 Repository Structure

```text
group-order-app/
├── backend/                  # Go Backend Service
│   ├── cmd/
│   │   └── api/
│   │       └── main.go       # HTTP server initialization & routes
│   ├── internal/
│   │   └── room/
│   │       ├── hub.go        # WebSocket connection orchestration & multiplexing
│   │       └── models.go     # Thread-safe in-memory room structures
│   ├── go.mod
│   └── go.sum
└── frontend/                 # Next.js Frontend Application
    ├── src/
    │   ├── app/
    │   │   ├── page.tsx      # Dark Mode landing & entry page
    │   │   └── room/[id]/    # Real-time room dynamic routing UI
    │   ├── hooks/
    │   │   └── useWebSocket.ts # Native React custom WebSocket hook
```

---

## ⚙️ Local Development Setup

1. Prerequisites
Go (v1.20+ recommended)
Node.js (v20.16.0+ recommended)

2. Run the Go Backend
Open a terminal, navigate to your backend folder, install dependencies, and start the server:

```Bash
cd backend
go mod tidy
go run cmd/api/main.go
```

The backend server will successfully initialize on http://localhost:8080.

3. Run the Next.js Frontend
Open a second terminal window, navigate to the frontend folder, install packages, and boot up the development client:

```Bash
cd frontend
npm install
npm run dev
```
The web client will be live and ready at http://localhost:3000.

---
## 🧪 How to Simulate a Live Group Order
Testing real-time synchronized features locally requires isolating your active browser sessions:
Open your standard browser window (Window A) and navigate to http://localhost:3000.

Enter your name and type a Room ID (e.g., 123), then click Enter Food Court Room.

Open a separate Incognito / Private Browsing window (Window B) and navigate to the exact same room link or join using the landing page with a different name.

Position the windows side-by-side. Add an item from any restaurant in Window A, and watch the card layout populate instantly in Window B via WebSockets without manual page refreshes!
