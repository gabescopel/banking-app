import axios, { type AxiosInstance } from "axios";
import { mockAxiosAdapter } from "@/infrastructure/axios-mock-adapter";

const BASE_URL = "/api";

export function createHttpClient(): AxiosInstance {
  const client = axios.create({
    baseURL: BASE_URL,
    adapter: mockAxiosAdapter,
    headers: { "Content-Type": "application/json" },
  });
  return client;
}

export const httpClient = createHttpClient();
