import { io, Socket } from "socket.io-client";

import { env } from "../config/env";
import { createMockSocket } from "../mocks/socketBus";

let socket: Socket | null = null;
let lastToken: string | null = null;
const mockSocket = createMockSocket("notifications");

export function getNotificationsSocket() {
  if (env.useMocks) return mockSocket as unknown as Socket;
  if (socket) return socket;

  socket = io(`${env.socketBaseUrl}/notifications`, {
    autoConnect: false,
    transports: ["websocket"],
    auth: {},
  });

  return socket;
}

export function connectNotificationsSocket(token: string) {
  const s = getNotificationsSocket();
  if (env.useMocks) return s;

  if (lastToken !== token) {
    lastToken = token;
    (s as any).auth = { token };
    if (s.connected) s.disconnect();
  }

  if (!s.connected) s.connect();
  return s;
}

export function disconnectNotificationsSocket() {
  if (env.useMocks) return;
  if (!socket) return;
  socket.disconnect();
  socket = null;
  lastToken = null;
}
