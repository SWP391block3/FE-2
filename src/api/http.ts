import axios from 'axios'
import { useAuthStore } from '../features/auth/store/authStore'

const baseURL = (import.meta.env.VITE_API_BASE_URL as string | undefined) || 'http://localhost:4000'

export const http = axios.create({
  baseURL,
})

http.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken
  if (token) {
    config.headers = config.headers ?? {}
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})
