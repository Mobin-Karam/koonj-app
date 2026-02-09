import { io, Socket } from "socket.io-client";

import { env } from "../config/env";

let socket: Socket | null = null;
let lastToken: string | null = null;

export function getNotificationsSocket() {
  if (socket) return socket;

  socket = io(`${env.socketBaseUrl}/notifications`, {
    autoConnect: false,
    transports: ["websocket"],
    auth: {}
  });

  return socket;
}

export function connectNotificationsSocket(token: string) {
  const s = getNotificationsSocket();

  if (lastToken !== token) {
    lastToken = token;
    (s as any).auth = { token };
    if (s.connected) s.disconnect();
  }

  if (!s.connected) s.connect();
  return s;
}

export function disconnectNotificationsSocket() {
  if (!socket) return;
  socket.disconnect();
  socket = null;
  lastToken = null;
}

