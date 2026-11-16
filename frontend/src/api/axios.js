import axios from 'axios'
import router from '../router' // Import instance router kamu

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api',
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json'
  }
})

// Request Interceptor (Sudah ada)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('gym_auth_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Response Interceptor (BARU: Penanganan Token Expired / 401)
api.interceptors.response.use(
  (response) => response, // Jika sukses (2xx), teruskan saja
  (error) => {
    // Jika backend merespons 401 (Unauthenticated / Token Expired)
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('gym_auth_token')
      
      // Cegah redirect berulang jika user memang sudah di halaman login
      if (router.currentRoute.value.path !== '/login') {
        router.push('/login')
      }
    }
    return Promise.reject(error)
  }
)

export default api