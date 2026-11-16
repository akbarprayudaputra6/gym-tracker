import { ref } from 'vue'
import api from '../api/axios'

export function useExercise() {
  const exercises = ref([])
  const isLoading = ref(false)
  const validationErrors = ref({})

  // GET /exercises
  const fetchExercises = async () => {
    isLoading.value = true
    try {
      const response = await api.get('/exercises')
      exercises.value = response.data
    } catch (err) {
      console.error('Gagal mengambil data latihan:', err)
    } finally {
      isLoading.value = false
    }
  }

  // POST /exercises dengan skema ExerciseRequest[cite: 1]
  const createExercise = async (exerciseData) => {
    isLoading.value = true
    validationErrors.value = {}
    try {
      const response = await api.post('/exercises', exerciseData)
      // Tambahkan data baru langsung ke state lokal agar UI reaktif tanpa perlu fetch ulang
      exercises.value.push(response.data)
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

  // DELETE /exercises/{id}[cite: 1]
  const deleteExercise = async (id) => {
    try {
      await api.delete(`/exercises/${id}`)
      // Hapus data dari array lokal berdasarkan ID
      exercises.value = exercises.value.filter(ex => ex.id !== id)
    } catch (err) {
      console.error('Gagal menghapus latihan:', err)
    }
  }
  const fetchExercisesByUserId = async (id) => {
    isLoading.value = true
    try {
      const response = await api.get(`/exercises/${id}`)
      exercises.value = response.data
    } catch (err) {
      console.error('Gagal mengambil data latihan:', err)
    } finally {
      isLoading.value = false
    }
  }

  return {
    exercises,
    isLoading,
    validationErrors,
    fetchExercises,
    createExercise,
    fetchExercisesByUserId,
    deleteExercise
  }
}