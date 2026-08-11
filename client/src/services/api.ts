import { io, Socket } from 'socket.io-client';

// Dynamic API Base URL (works both locally and across Local Network!)
const getApiBaseUrl = () => {
  const host = window.location.hostname;
  return `http://${host}:5000`;
};

export const API_BASE_URL = getApiBaseUrl();

export const socket: Socket = io(API_BASE_URL, {
  autoConnect: true,
  transports: ['websocket', 'polling']
});

export async function fetchJson(endpoint: string, options: RequestInit = {}) {
  const res = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    },
    ...options
  });
  
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP error ${res.status}`);
  }
  
  return res.json();
}
