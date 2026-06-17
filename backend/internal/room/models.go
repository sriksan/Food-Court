package room

import "sync"

type CartItem struct {
	ID string `json:"id"`
	Restaurant string `json:"restaurant"`
	ItemName string `json:"itemName"`
}


type Room struct {
	ID string `json:"id"`
	Password string `json:"-"`
	Mutex sync.RWMutex `json:"-"`
	Clients map[*Client]bool `json:"-"`
	SharedCart map[string][]CartItem `json:"sharedCart"` 
}

func NewRoom(id string, password string) *Room {
	return &Room{
		ID: id,
		Password: password,
		Clients: make(map[*Client]bool),
		SharedCart: make(map[string][]CartItem),
	}
}