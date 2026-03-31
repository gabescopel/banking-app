import axios, { type AxiosInstance } from 'axios'
import { API_BASE_URL } from '@/constants'
import { mockAxiosAdapter } from '@/infrastructure/axios-mock-adapter'

export function createHttpClient(): AxiosInstance {
  const client = axios.create({
    baseURL: API_BASE_URL,
    adapter: mockAxiosAdapter,
    headers: { 'Content-Type': 'application/json' },
  })
  return client
}

export const httpClient = createHttpClient()
