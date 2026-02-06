import { io, Socket } from "socket.io-client";

import { env } from "../config/env";

let socket: Socket | null = null;
let lastToken: string | null = null;

export function getDmSocket() {
  if (socket) return socket;

  socket = io(`${env.socketBaseUrl}/dm`, {
    autoConnect: false,
    transports: ["websocket"],
    auth: {}
  });

  return socket;
}

export function connectDmSocket(token: string) {
  const s = getDmSocket();

  // If the auth token changes, force a reconnect so the backend can re-authenticate.
  if (lastToken !== token) {
    lastToken = token;
    (s as any).auth = { token };
    if (s.connected) s.disconnect();
  }

  if (!s.connected) s.connect();
  return s;
}

export function disconnectDmSocket() {
  if (!socket) return;
  socket.disconnect();
  socket = null;
  lastToken = null;
}

