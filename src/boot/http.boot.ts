import { HTTP_TIMEOUT_MS } from '@constants/http.constants'
import axios from 'axios'

// Not a Vue plugin: services import this instance directly.
export const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: HTTP_TIMEOUT_MS,
})
