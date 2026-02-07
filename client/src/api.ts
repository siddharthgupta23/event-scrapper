import axios from "axios";
import type { EventItem, OptInPayload, EventImportRequest } from "./types";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: true,
});

export const fetchEvents = async (params?: Record<string, any>): Promise<EventItem[]> => {
  const { data } = await api.get("/events", { params });
  return data;
};

export const fetchEvent = async (id: string): Promise<EventItem> => {
  const { data } = await api.get(`/events/${id}`);
  return data;
};

export const submitOptIn = async (payload: OptInPayload & { eventId: string }) => {
  await api.post("/optins", payload);
};

export const getCurrentUser = async () => {
  try {
    const { data, status } = await api.get("/auth/me");
    if (status === 204) return null;
    return data;
  } catch {
    return null;
  }
};

export const importEvent = async (id: string, body: EventImportRequest) => {
  const { data } = await api.post(`/events/${id}/import`, body);
  return data;
};

export default api;
