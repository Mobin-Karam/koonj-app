import { io, Socket } from "socket.io-client";

import { env } from "../config/env";

let socket: Socket | null = null;

export function getCommunitySocket() {
  if (socket) return socket;

  socket = io(`${env.socketBaseUrl}/community`, {
    autoConnect: false,
    transports: ["websocket"]
  });

  return socket;
}

export function connectCommunitySocket() {
  const s = getCommunitySocket();
  if (!s.connected) s.connect();
  return s;
}

export function disconnectCommunitySocket() {
  if (!socket) return;
  socket.disconnect();
  socket = null;
}

