<script setup>
import { onMounted, reactive } from 'vue'
import { useExercise } from '../composables/useExercise'

const { 
  exercises, 
  isLoading, 
  validationErrors, 
  fetchExercises, 
  createExercise, 
  deleteExercise 
} = useExercise()

const form = reactive({
  name: '',
  category: 'push', 
  tracking_type: 'weight_reps' 
})

onMounted(() => {
  fetchExercises()
})

const handleCreate = async () => {
  const success = await createExercise(form)
  if (success) {
    form.name = ''
  }
}
</script>

<template>
  <div class="exercise-container">
    <div class="page-header">
      <h2>Katalog Latihan</h2>
    </div>

    <!-- Form Tambah Latihan (Mobile First) -->
    <div class="card">
      <h3 class="card-title">Tambah Baru</h3>
      <form @submit.prevent="handleCreate" class="responsive-form">
        
        <div class="form-group">
          <label>Nama Latihan</label>
          <input v-model="form.name" type="text" placeholder="Cth: Bench Press" required />
          <span v-if="validationErrors.name" class="error">{{ validationErrors.name[0] }}</span>
        </div>

        <div class="form-group">
          <label>Kategori</label>
          <select v-model="form.category">
            <option value="push">Push</option>
            <option value="pull">Pull</option>
            <option value="leg">Leg</option>
            <option value="core">Core</option>
            <option value="cardio">Cardio</option>
          </select>
        </div>

        <div class="form-group">
          <label>Tipe Pencatatan</label>
          <select v-model="form.tracking_type">
            <option value="weight_reps">Beban & Rep</option>
            <option value="bodyweight_reps">Hanya Rep</option>
            <option value="duration">Durasi</option>
          </select>
        </div>

        <button type="submit" class="btn-submit" :disabled="isLoading">
          {{ isLoading ? 'Menyimpan...' : 'Simpan' }}
        </button>
      </form>
    </div>

    <!-- Daftar Latihan (Card List Version) -->
    <div class="list-section">
      <h3 class="section-title">Daftar Latihan</h3>
      <p v-if="isLoading && exercises.length === 0" class="text-muted">Memuat data...</p>
      
      <div v-else class="exercise-list">
        <div v-for="exercise in exercises" :key="exercise.id" class="exercise-item">
          <div class="exercise-info">
            <h4>{{ exercise.name }}</h4>
            <div class="exercise-meta">
              <span :class="['badge', `badge-${exercise.category}`]">{{ exercise.category }}</span>
              <span class="tracking-type">• {{ exercise.tracking_type.replace('_', ' ') }}</span>
            </div>
          </div>
          <button @click="deleteExercise(exercise.id)" class="btn-icon-delete" title="Hapus">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
          </button>
        </div>

        <div v-if="exercises.length === 0" class="empty-state">
          Belum ada data latihan.
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Base Styles (Mobile First) */
.exercise-container {
  max-width: 900px;
  margin: 0 auto;
}
.page-header h2 {
  margin-top: 0;
  margin-bottom: 1.5rem;
  font-size: 1.5rem;
}
.card {
  background: white;
  padding: 1.25rem;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
  margin-bottom: 2rem;
  border: 1px solid #f1f5f9;
}
.card-title, .section-title {
  margin-top: 0;
  margin-bottom: 1rem;
  font-size: 1.1rem;
  color: #1e293b;
}

/* Responsive Form: Default stack vertikal untuk HP */
.responsive-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.form-group {
  display: flex;
  flex-direction: column;
}
.form-group label {
  font-size: 0.85rem;
  font-weight: 600;
  color: #475569;
  margin-bottom: 0.4rem;
}
input, select {
  padding: 0.75rem; /* Touch target lebih besar */
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font-size: 1rem;
  background-color: #f8fafc;
}
input:focus, select:focus {
  outline: none;
  border-color: #3b82f6;
  background-color: white;
}
.btn-submit {
  padding: 0.75rem;
  background-color: #2563eb;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  margin-top: 0.5rem;
}
.btn-submit:disabled {
  opacity: 0.7;
}

/* Exercise List (Pengganti Tabel) */
.exercise-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}
.exercise-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: white;
  padding: 1rem;
  border-radius: 10px;
  border: 1px solid #e2e8f0;
}
.exercise-info h4 {
  margin: 0 0 0.25rem 0;
  font-size: 1.05rem;
  color: #0f172a;
}
.exercise-meta {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.85rem;
}
.badge {
  padding: 0.15rem 0.5rem;
  border-radius: 6px;
  font-weight: 600;
  font-size: 0.75rem;
  text-transform: uppercase;
}
/* Opsional: Warna badge dinamis */
.badge-push { background: #fee2e2; color: #991b1b; }
.badge-pull { background: #e0f2fe; color: #075985; }
.badge-leg { background: #fef3c7; color: #92400e; }
.badge-core { background: #f3e8ff; color: #6b21a8; }
.badge-cardio { background: #dcfce3; color: #166534; }

.tracking-type {
  color: #64748b;
  text-transform: capitalize;
}
.btn-icon-delete {
  background: none;
  border: none;
  color: #ef4444;
  padding: 0.5rem;
  cursor: pointer;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.btn-icon-delete:hover {
  background-color: #fee2e2;
}
.empty-state {
  text-align: center;
  padding: 2rem;
  color: #64748b;
  background: white;
  border-radius: 10px;
  border: 1px dashed #cbd5e1;
}
.error {
  color: #ef4444;
  font-size: 0.8rem;
  margin-top: 0.2rem;
}

/* Media Queries untuk Tablet & Desktop (Lebar layar >= 768px) */
@media (min-width: 768px) {
  .responsive-form {
    flex-direction: row;
    align-items: flex-end;
  }
  .form-group {
    flex: 1; /* Biarkan input mengambil sisa ruang seimbang */
  }
  .form-group:first-child {
    flex: 2; /* Kolom nama latihan lebih lebar */
  }
  .btn-submit {
    margin-top: 0;
    margin-bottom: 0; /* Menyesuaikan agar sejajar dengan input */
    padding: 0.75rem 1.5rem;
  }
}
</style>