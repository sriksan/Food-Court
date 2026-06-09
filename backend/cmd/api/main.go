package main

import (
	"log"
	"net/http"
	"group-order/internal/room"
)

func main() {
	hub := room.NewHub()

	// WebSocket path
	http.HandleFunc("/ws", hub.HandleWebSocket)

	log.Println("Server successfully started on :8080")
	if err := http.ListenAndServe(":8080", nil); err != nil {
		log.Fatal("ListenAndServe:", err)
	}
}