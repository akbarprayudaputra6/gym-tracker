<script setup>
import { onMounted, reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useWorkoutSession } from '../composables/useWorkoutSession'
import { useExercise } from '../composables/useExercise'
import { useAuth } from '../composables/useAuth'

const router = useRouter()
const { createSession, isLoading, validationErrors } = useWorkoutSession()
const { exercises, fetchExercises } = useExercise()
const { user } = useAuth()

// 1. Pecah menjadi dua Computed Properties agar rapi di Dropdown
const systemExercises = computed(() => {
  return exercises.value.filter(ex => ex.user_id === null) // Latihan bawaan[cite: 1]
})

const { fetchCurrentUser } = useAuth()

onMounted(() => {
  fetchCurrentUser() // Wajib agar state 'user' (termasuk user.id) terisi!
})

const myExercises = computed(() => {
  if (!user.value) return []
  return exercises.value.filter(ex => ex.user_id === user.value.id) // Latihan buatan user[cite: 1]
})

const form = reactive({
  date: new Date().toISOString().slice(0, 16),
  day_type: '',
  notes: '',
  sets: []
})

onMounted(async () => {
  await fetchExercises()
  if (systemExercises.value.length === 0 && myExercises.value.length === 0) {
    alert("Katalog latihan kosong!")
  } else {
    addSet() 
  }
})

const addSet = () => {
  form.sets.push({
    exercise_id: '',
    set_number: form.sets.length + 1,
    reps: null,
    weight_kg: null,
    duration_seconds: null
  })
}

const removeSet = (index) => {
  form.sets.splice(index, 1)
  form.sets.forEach((set, i) => {
    set.set_number = i + 1
  })
}

// 2. Fungsi pembantu untuk mengecek tipe pencatatan latihan yang dipilih[cite: 1]
const getTrackingType = (exerciseId) => {
  if (!exerciseId) return null
  const exercise = exercises.value.find(ex => ex.id === exerciseId)
  return exercise ? exercise.tracking_type : null
}

const handleSubmit = async () => {
  if (form.sets.length === 0) return alert("Tambahkan minimal 1 set latihan!")
  
  // Bersihkan data yang tidak relevan sebelum dikirim ke backend
  // Misalnya: jika tipe 'duration', pastikan reps & weight_kg dikosongkan (null)
  const payload = { ...form }
  payload.sets = payload.sets.map(set => {
    const type = getTrackingType(set.exercise_id)
    if (type === 'duration') {
      set.reps = null
      set.weight_kg = null
    } else if (type === 'bodyweight_reps') {
      set.weight_kg = null
      set.duration_seconds = null
    } else if (type === 'weight_reps') {
      set.duration_seconds = null
    }
    return set
  })
  
  const success = await createSession(payload)
  if (success) {
    alert("Sesi latihan berhasil dicatat!")
    router.push('/')
  }
}
</script>

<template>
  <div class="session-container">
    <div class="page-header">
      <h2>Catat Workout</h2>
      <p class="subtitle">Rekam jejak latihanmu hari ini</p>
    </div>

    <form @submit.prevent="handleSubmit" class="session-form">
      
      <!-- Info Sesi -->
      <div class="card session-info">
        <div class="form-group">
          <label>Waktu Latihan</label>
          <input v-model="form.date" type="datetime-local" required />
        </div>
        <div class="form-group">
          <label>Tipe Hari <span class="optional">(Opsional)</span></label>
          <input v-model="form.day_type" type="text" placeholder="Cth: Leg Day, Push Day" />
        </div>
        <div class="form-group">
          <label>Catatan <span class="optional">(Opsional)</span></label>
          <textarea v-model="form.notes" rows="2" placeholder="Bagaimana rasanya performamu hari ini?"></textarea>
        </div>
      </div>

      <div class="sets-header">
        <h3>Daftar Set Latihan</h3>
      </div>
      <span v-if="validationErrors.sets" class="error block-error">{{ validationErrors.sets[0] }}</span>

      <div class="sets-container">
        <div v-for="(set, index) in form.sets" :key="index" class="card set-card">
          <div class="set-header">
            <span class="set-badge">Set {{ set.set_number }}</span>
            <button v-if="form.sets.length > 1" @click.prevent="removeSet(index)" class="btn-icon-delete" title="Hapus Set">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="3 6 5 6 21 6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              </svg>
            </button>
          </div>

          <div class="form-group">
            <select v-model="set.exercise_id" required class="select-exercise">
              <option value="" disabled>-- Pilih Latihan --</option>
              
              <!-- Menggunakan optgroup untuk membedakan asal usul latihan -->
              <optgroup label="🏢 Bawaan Sistem" v-if="systemExercises.length > 0">
                <option v-for="ex in systemExercises" :key="ex.id" :value="ex.id">
                  {{ ex.name }}
                </option>
              </optgroup>
              
              <optgroup label="👤 Latihan Milikmu" v-if="myExercises.length > 0">
                <option v-for="ex in myExercises" :key="ex.id" :value="ex.id">
                  {{ ex.name }}
                </option>
              </optgroup>
            </select>
          </div>

          <!-- Input Grid Dinamis (Hanya muncul jika latihan sudah dipilih) -->
          <div class="metrics-grid" v-if="set.exercise_id">
            
            <!-- Muncul jika tipe: weight_reps -->
            <div class="metric-input" v-if="getTrackingType(set.exercise_id) === 'weight_reps'">
              <label>Beban (Kg)</label>
              <input v-model="set.weight_kg" type="number" step="0.1" min="0" placeholder="0" />
            </div>

            <!-- Muncul jika tipe: weight_reps ATAU bodyweight_reps -->
            <div class="metric-input" v-if="['weight_reps', 'bodyweight_reps'].includes(getTrackingType(set.exercise_id))">
              <label>Reps</label>
              <input v-model="set.reps" type="number" min="1" placeholder="0" />
            </div>

            <!-- Muncul jika tipe: duration -->
            <div class="metric-input" v-if="getTrackingType(set.exercise_id) === 'duration'">
              <label>Durasi (Detik)</label>
              <input v-model="set.duration_seconds" type="number" min="1" placeholder="0" />
            </div>

          </div>
          
          <div class="empty-metrics" v-else>
            Pilih latihan terlebih dahulu untuk mengisi target.
          </div>
        </div>
      </div>

      <button type="button" @click="addSet" class="btn-add-set">
        + Tambah Set Baru
      </button>

      <div class="bottom-spacer"></div>

      <div class="action-bar">
        <div class="action-bar-inner">
          <button type="submit" class="btn-save" :disabled="isLoading">
            {{ isLoading ? 'Menyimpan Data...' : 'Simpan Sesi Workout' }}
          </button>
        </div>
      </div>
    </form>
  </div>
</template>

<style scoped>
/* (Salin style dari jawaban sebelumnya) */
.session-container { max-width: 600px; margin: 0 auto; min-height: 100vh; }
.page-header { margin-bottom: 1.5rem; }
.page-header h2 { margin: 0 0 0.25rem 0; font-size: 1.75rem; color: #0f172a; }
.subtitle { margin: 0; color: #64748b; font-size: 0.95rem; }
.card { background: white; padding: 1.25rem; border-radius: 12px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); margin-bottom: 1.25rem; border: 1px solid #f1f5f9; }
.form-group { display: flex; flex-direction: column; margin-bottom: 1rem; }
.form-group label, .metric-input label { font-size: 0.85rem; font-weight: 600; color: #334155; margin-bottom: 0.4rem; }
.optional { font-weight: normal; color: #94a3b8; font-size: 0.75rem; }
input, select, textarea { padding: 0.85rem; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 1rem; background-color: #f8fafc; transition: all 0.2s; }
input:focus, select:focus, textarea:focus { outline: none; border-color: #3b82f6; background-color: white; }
.sets-header h3 { font-size: 1.15rem; margin-bottom: 1rem; }
.set-card { border-left: 4px solid #3b82f6; }
.set-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; padding-bottom: 0.75rem; border-bottom: 1px solid #f1f5f9; }
.set-badge { background: #eff6ff; color: #2563eb; padding: 0.25rem 0.75rem; border-radius: 99px; font-size: 0.85rem; font-weight: 700; }
.btn-icon-delete { background: none; border: none; color: #ef4444; cursor: pointer; }
.btn-icon-delete:hover { background: #fee2e2; border-radius: 8px; }

/* Grid disesuaikan dengan Flex agar bisa beradaptasi jika inputnya hanya 1 atau 2 */
/* Ubah bagian ini di dalam <style scoped> */
.metrics-grid {
  display: flex;
  flex-direction: column; /* Mengubah susunan menyamping menjadi ke bawah */
  gap: 0.75rem;
  margin-top: 1rem;
}

.metric-input {
  display: flex;
  flex-direction: column;
  width: 100%; /* Memastikan input mengambil lebar penuh kartu */
}

.metric-input input { 
  text-align: left; /* Mengubah teks kembali ke kiri agar lebih natural saat ditumpuk vertikal */
  padding: 0.85rem;
}

.empty-metrics {
  font-size: 0.85rem;
  color: #94a3b8;
  text-align: center;
  padding: 1rem 0 0.5rem 0;
  font-style: italic;
}
.btn-add-set { width: 100%; padding: 1rem; background: transparent; color: #3b82f6; border: 2px dashed #93c5fd; border-radius: 12px; font-weight: 600; font-size: 1rem; cursor: pointer; }
.bottom-spacer { height: 100px; }
.action-bar { position: fixed; bottom: 0; left: 0; right: 0; padding: 1rem; background: rgba(255,255,255,0.85); backdrop-filter: blur(8px); z-index: 10; border-top: 1px solid #e2e8f0;}
.action-bar-inner { max-width: 600px; margin: 0 auto; }
.btn-save { width: 100%; padding: 1rem; background-color: #10b981; color: white; border: none; border-radius: 99px; font-size: 1.1rem; font-weight: bold; cursor: pointer; }
</style>