package room

import (
	"encoding/json"
	"fmt"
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
	password := r.URL.Query().Get("password")
	if roomID == "" || username == "" || password == "" {
		http.Error(w, "Missing fields", http.StatusBadRequest)
		return
	}

	// Creating new rooms with RoomID and password
	h.Mutex.Lock()
	rm, exists := h.Rooms[roomID]
	if !exists {
		rm = NewRoom(roomID, password)
		h.Rooms[roomID] = rm
	}
	h.Mutex.Unlock()

	// Verify the password for existing rooms
	rm.Mutex.RLock()
    if rm.Password != password {
        rm.Mutex.RUnlock()
        http.Error(w, "Incorrect room password", http.StatusUnauthorized)
        return
    }
    rm.Mutex.RUnlock()

    conn, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		log.Printf("WS Upgrade error: %v", err)
		return
	}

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
	Action string `json:"action"` // e.g., "ADD_ITEM"
	ItemID string `json:"itemId,omitempty"`
	Restaurant string `json:"restaurant"`
	ItemName string `json:"itemName"`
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
		
		c.Room.Mutex.Lock()

		switch action.Action {
			case "ADD_ITEM":
					
					if _, exists := c.Room.SharedCart[username]; !exists {
						c.Room.SharedCart[username] = []CartItem{}
					}

					newItem := CartItem{
						ID: fmt.Sprintf("%d", len(c.Room.SharedCart[username])+1),
						Restaurant: action.Restaurant,
						ItemName:   action.ItemName,
					}
					
					c.Room.SharedCart[username] = append(c.Room.SharedCart[username], newItem)
					c.Room.Mutex.Unlock()

				h.BroadcastRoomState(c.Room)

			case "REMOVE_ITEM":
				userItems := c.Room.SharedCart[username]
				for i, item := range userItems {
					if item.ID == action.ItemID {
						// Slices out index 'i' by merging everything before and after it
						c.Room.SharedCart[username] = append(userItems[:i], userItems[i+1:]...)
						break
					}
				}
				c.Room.Mutex.Unlock()
				h.BroadcastRoomState(c.Room)
	
			case "EDIT_ITEM":
				userItems := c.Room.SharedCart[username]
				for i, item := range userItems {
					if item.ID == action.ItemID {
						// Directly update both fields beautifully since we have them in IncomingAction!
						userItems[i].Restaurant = action.Restaurant
						userItems[i].ItemName = action.ItemName
						break
					}
				}
				c.Room.Mutex.Unlock()
				h.BroadcastRoomState(c.Room)
	
			case "CLEAR_CART":
				// Overwrites their map entry with a fresh, blank array
				c.Room.SharedCart[username] = []CartItem{}
				c.Room.Mutex.Unlock()
				h.BroadcastRoomState(c.Room)
			
			default:
				c.Room.Mutex.Unlock()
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