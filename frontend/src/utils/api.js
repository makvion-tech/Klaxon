import axios from 'axios'

// Requests go to /api on the same address as the website.
// In development, Vite forwards them to the backend (see README).
const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  timeout: 30000,
  headers: { 'X-Requested-With': 'XMLHttpRequest' },
})

export default api
