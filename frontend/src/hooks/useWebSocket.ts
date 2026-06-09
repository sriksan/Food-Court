import { useEffect, useState, useRef } from "react";

interface CartItem {
  id: string;
  restaurant: string;
  itemName: string;
}

interface RoomState {
  id: string;
  sharedCart: Record<string, CartItem[]>; // Map/Object matching Go's backend structure
}

export function useWebSocket(roomId: string, username: string) {
  const [roomState, setRoomState] = useState<RoomState | null>(null);
  const ws = useRef<WebSocket | null>(null);

  useEffect(() => {
    if (!roomId || !username) return;

    // Connect to the Go backend websocket endpoint
    ws.current = new WebSocket(`ws://localhost:8080/ws?roomId=${roomId}&username=${username}`);

    ws.current.onmessage = (event) => {
      const data: RoomState = JSON.parse(event.data);
      setRoomState(data);
    };

    return () => {
      ws.current?.close();
    };
  }, [roomId, username]);

  const addItem = (restaurant: string, itemName: string) => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.send(
        JSON.stringify({
          action: "ADD_ITEM",
          restaurant,
          itemName,
        })
      );
    }
  };

  return { roomState, addItem };
}