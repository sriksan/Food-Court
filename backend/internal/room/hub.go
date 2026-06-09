package room

import (
	"encoding/json"
	"log"
	"net/http"
	"sync"

	"github.com/gorilla/websocket"
)

var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool { return true }, // Allow frontend dev server
}

// Client represents a connected user's WS socket
type Client struct {
	Room *Room
	Conn *websocket.Conn
}

// Hub manages all active rooms in memory
type Hub struct {
	Mutex sync.RWMutex
	Rooms map[string]*Room
}

func NewHub() *Hub {
	return &Hub{Rooms: make(map[string]*Room)}
}

// HandleWebSocket manages connection up-grades, room routing, and incoming actions
func (h *Hub) HandleWebSocket(w http.ResponseWriter, r *http.Request) {
	roomID := r.URL.Query().Get("roomId")
	username := r.URL.Query().Get("username")
	if roomID == "" || username == "" {
		http.Error(w, "Missing roomId or username", http.StatusBadRequest)
		return
	}

	conn, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		log.Printf("WS Upgrade error: %v", err)
		return
	}

	h.Mutex.Lock()
	rm, exists := h.Rooms[roomID]
	if !exists {
		rm = NewRoom(roomID)
		h.Rooms[roomID] = rm
	}
	h.Mutex.Unlock()

	client := &Client{Room: rm, Conn: conn}

	rm.Mutex.Lock()
	rm.Clients[client] = true
	rm.Mutex.Unlock()

	// Immediately broadcast current state to the newly joined user
	h.BroadcastRoomState(rm)

	// Listen for incoming messages (e.g., adding items)
	go h.listenToClient(client, username)
}

// IncomingAction payload structure from frontend
type IncomingAction struct {
	Action     string   `json:"action"` // e.g., "ADD_ITEM"
	Restaurant string   `json:"restaurant"`
	ItemName   string   `json:"itemName"`
}

func (h *Hub) listenToClient(c *Client, username string) {
	defer func() {
		c.Room.Mutex.Lock()
		delete(c.Room.Clients, c)
		c.Room.Mutex.Unlock()
		c.Conn.Close()
	}()

	for {
		_, message, err := c.Conn.ReadMessage()
		if err != nil {
			break // Client disconnected
		}

		var action IncomingAction
		if err := json.Unmarshal(message, &action); err != nil {
			continue
		}

		if action.Action == "ADD_ITEM" {
			c.Room.Mutex.Lock()
			newItem := CartItem{
				ID:         string(rune(len(c.Room.SharedCart[username]) + 1)), // Simple basic ID generation
				Restaurant: action.Restaurant,
				ItemName:   action.ItemName,
			}
			// Append item under the specific user's map key
			c.Room.SharedCart[username] = append(c.Room.SharedCart[username], newItem)
			c.Room.Mutex.Unlock()

			// Broadcast updated state to everyone in the room
			h.BroadcastRoomState(c.Room)
		}
	}
}

func (h *Hub) BroadcastRoomState(rm *Room) {
	rm.Mutex.RLock()
	defer rm.Mutex.RUnlock()

	payload, err := json.Marshal(rm)
	if err != nil {
		return
	}

	for client := range rm.Clients {
		_ = client.Conn.WriteMessage(websocket.TextMessage, payload)
	}
}