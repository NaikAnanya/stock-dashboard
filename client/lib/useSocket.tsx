"use client";
import { useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";

const URL = process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:4000";

export default function useSocket() {
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!socketRef.current) {
      socketRef.current = io(URL, { autoConnect: true, transports: ["websocket","polling"] });
    }
    return () => {
      socketRef.current?.disconnect();
      socketRef.current = null;
    };
  }, []);

  return socketRef;
}
