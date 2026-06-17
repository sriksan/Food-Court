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

export function useWebSocket(roomId: string, username: string, password: string) {
  const [roomState, setRoomState] = useState<RoomState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const ws = useRef<WebSocket | null>(null);

  const [prevParams, setPrevParams] = useState({ roomId, username, password });

  if (prevParams.roomId !== roomId || prevParams.username !== username || prevParams.password !== password) {
    setPrevParams({ roomId, username, password });
    setError(null);
    setRoomState(null);
  }

  useEffect(() => {
    if (!roomId || !username || !password) return;

    const wsUrl = `ws://localhost:8080/ws?roomId=${encodeURIComponent(roomId)}&username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`;
    const socket = new WebSocket(wsUrl);
    ws.current = socket;

    socket.onopen = () => {
      setError(null);
    };

    socket.onmessage = (event) => {
      try {
        const data: RoomState = JSON.parse(event.data);
        setRoomState(data);
      } catch (err) {
        console.error("Error parsing websocket message:", err);
      }
    };

    socket.onerror = () => {
      setError("Failed to connect to the room. The server might be down or incorrect password was supplied.");
    };

    socket.onclose = (event) => {
      if (!event.wasClean) {
        setError("Connection lost. Please verify the room password and server status.");
      }
    };

    return () => {
      socket.close();
    };
  }, [roomId, username, password]);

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

  const removeItem = (itemId: string) => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.send(
        JSON.stringify({
          action: "REMOVE_ITEM",
          itemId,
        })
      );
    }
  };

  const editItem = (itemId: string, restaurant: string, itemName: string) => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.send(
        JSON.stringify({
          action: "EDIT_ITEM",
          itemId,
          restaurant,
          itemName,
        })
      );
    }
  };

  const clearCart = () => {
    ws.current?.send(JSON.stringify({ 
      action: "CLEAR_CART" 
    }));
  };

  return { roomState, addItem, removeItem, editItem, clearCart, error };
}