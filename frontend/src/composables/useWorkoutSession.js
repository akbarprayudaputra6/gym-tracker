import { ref } from 'vue'
import api from '../api/axios'

export function useWorkoutSession() {
  const sessions = ref([])
  const currentSession = ref(null)
  const isLoading = ref(false)
  const validationErrors = ref({})

  // Mengambil riwayat sesi latihan (GET /sessions)
  const fetchSessions = async () => {
    isLoading.value = true
    try {
      const response = await api.get('/sessions')
      sessions.value = response.data.data // Asumsi backend pakai resource wrapper 'data'
    } catch (err) {
      console.error('Gagal mengambil sesi:', err)
    } finally {
      isLoading.value = false
    }
  }

  // Menyimpan sesi baru beserta array sets (POST /sessions)
  const createSession = async (sessionData) => {
    isLoading.value = true
    validationErrors.value = {}
    try {
      const response = await api.post('/sessions', sessionData)
      sessions.value.unshift(response.data.data) // Tambah ke atas list
      return true
    } catch (err) {
      if (err.response && err.response.status === 422) {
        validationErrors.value = err.response.data.errors
      }
      return false
    } finally {
      isLoading.value = false
    }
  }

  const fetchSessionById = async (id) => {
    isLoading.value = true
    currentSession.value = null
    try {
      const response = await api.get(`/sessions/${id}`)
      currentSession.value = response.data.data
    } catch (err) {
      console.error('Gagal mengambil detail sesi:', err)
    } finally {
      isLoading.value = false
    }
  }

  const deleteSession = async (id) => {
    try {
      await api.delete(`/sessions/${id}`)
      // Hapus sesi dari array lokal secara reaktif agar UI langsung ter-update tanpa reload
      sessions.value = sessions.value.filter(session => session.id !== id)
      return true
    } catch (err) {
      console.error('Gagal menghapus sesi latihan:', err)
      alert('Gagal menghapus sesi latihan.')
      return false
    }
  }

  return {
    sessions,
    currentSession,
    isLoading,
    validationErrors,
    fetchSessions,
    fetchSessionById,
    createSession,
    deleteSession
  }
}