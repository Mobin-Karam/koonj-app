import { io, Socket } from "socket.io-client";

import { env } from "../config/env";
import { createMockSocket } from "../mocks/socketBus";

let socket: Socket | null = null;
const mockSocket = createMockSocket("community");

export function getCommunitySocket() {
  if (env.useMocks) return mockSocket as unknown as Socket;
  if (socket) return socket;

  socket = io(`${env.socketBaseUrl}/community`, {
    autoConnect: false,
    transports: ["websocket"],
  });

  return socket;
}

export function connectCommunitySocket() {
  const s = getCommunitySocket();
  if (env.useMocks) return s;
  if (!s.connected) s.connect();
  return s;
}

export function disconnectCommunitySocket() {
  if (env.useMocks) return;
  if (!socket) return;
  socket.disconnect();
  socket = null;
}
