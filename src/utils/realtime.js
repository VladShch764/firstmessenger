import { Centrifuge } from 'centrifuge';
import { getRealtimeToken, apiFetch } from './api.js';

const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8080/connection/websocket';

let client = null;
let subscription = null;

export async function connectRealtime(onEvent) {
  const { channel } = await getRealtimeToken();

  client = new Centrifuge(WS_URL, {
    getToken: async () => {
      const res = await apiFetch('/realtime/token');
      const data = await res.json();
      return data.token;
    },
  });

  subscription = client.newSubscription(channel);
  subscription.on('publication', (ctx) => {
    const { type, data } = ctx.data;
    onEvent(type, data);
  });
  subscription.subscribe();
  client.connect();
  return channel;
}

export function disconnectRealtime() {
  try {
    subscription?.unsubscribe();
    client?.disconnect();
  } catch {
    // ignore
  }
  client = null;
  subscription = null;
}