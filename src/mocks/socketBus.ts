import type { Socket } from "socket.io-client";

type Namespace = "community" | "notifications" | "dm";
type Handler = (payload: any) => void;

const listeners: Record<Namespace, Record<string, Set<Handler>>> = {
  community: {},
  notifications: {},
  dm: {}
};

function getListenerSet(ns: Namespace, event: string) {
  if (!listeners[ns][event]) listeners[ns][event] = new Set<Handler>();
  return listeners[ns][event]!;
}

export function emitMockSocketEvent(ns: Namespace, event: string, payload?: any) {
  const set = listeners[ns][event];
  if (!set?.size) return;
  for (const handler of Array.from(set)) {
    try {
      handler(payload);
    } catch {
      // Swallow handler errors in mock mode so one bad listener does not break others.
    }
  }
}

export function createMockSocket(ns: Namespace) {
  let connected = false;

  const socket = {
    get connected() {
      return connected;
    },
    on(event: string, handler: Handler) {
      getListenerSet(ns, event).add(handler);
      return socket;
    },
    off(event?: string, handler?: Handler) {
      if (!event) {
        Object.values(listeners[ns]).forEach((set) => set.clear());
        return socket;
      }
      if (handler) {
        listeners[ns][event]?.delete(handler);
      } else {
        delete listeners[ns][event];
      }
      return socket;
    },
    emit(_event: string, _payload?: any) {
      // Client-to-server emits are no-ops in mock mode.
      return socket;
    },
    connect() {
      connected = true;
      return socket;
    },
    disconnect() {
      connected = false;
      return socket;
    }
  };

  return socket as unknown as Socket;
}
