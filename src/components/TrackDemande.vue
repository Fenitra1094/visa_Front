<template>
  <div class="track-container">
    <div class="track-wrapper">
      <!-- En-tête -->
      <header class="track-header">
        <h1>📱 Suivi de Demande de Visa -  3371- 3265 - 3273</h1>
        <p class="subtitle">Suivez votre demande en temps réel</p>
      </header>

      <!-- Formulaire de recherche - UNIQUEMENT si pas d'ID dans l'URL -->
      <div v-if="!route.params.numeroDemande" class="search-form">
        <form @submit.prevent="performSearch">
          <div class="form-group">
            <label>Entrez votre numéro:</label>
            <input 
              v-model="searchCriteria" 
              type="text" 
              placeholder="Ex: DEMANDE-000002 ou numéro de passeport"
              @keyup.enter="performSearch"
              class="search-input"
            />
          </div>
          <button type="submit" :disabled="loading" class="search-button">
            <span v-if="!loading">🔍 Suivre</span>
            <span v-else>⏳ Recherche en cours...</span>
          </button>
        </form>

        <!-- Messages d'erreur -->
        <div v-if="error" class="error-message">
          ⚠️ {{ error }}
        </div>
      </div>

      <!-- Résultats -->
      <div v-if="demande" class="track-result">
        <!-- Statut principal -->
        <div class="status-section">
          <div class="status-card">
            <h2>{{ demande.numeroDemande }}</h2>
            <div :class="['status-display', getStatusClass(demande.statutActuel)]">
              <span class="status-icon">{{ getStatusIcon(demande.statutActuel) }}</span>
              <span class="status-text">{{ demande.statutActuel }}</span>
            </div>
          </div>
        </div>

        <!-- Infos demandeur -->
        <div class="demandeur-section">
          <h3>📋 Informations</h3>
          <div class="info-block">
            <div class="info-pair">
              <span class="info-key">Demandeur:</span>
              <span class="info-val">{{ demande.prenomDemandeur }} {{ demande.nomDemandeur }}</span>
            </div>
            <div class="info-pair">
              <span class="info-key">Type:</span>
              <span class="info-val">{{ demande.typeDemande }}</span>
            </div>
            <div class="info-pair">
              <span class="info-key">Date Demande:</span>
              <span class="info-val">{{ formatDate(demande.dateDemande) }}</span>
            </div>
            <div v-if="demande.dateTraitement" class="info-pair">
              <span class="info-key">Date Traitement:</span>
              <span class="info-val">{{ formatDate(demande.dateTraitement) }}</span>
            </div>
          </div>
        </div>

        <!-- Historique des statuts -->
        <div v-if="demande.historiqueStatuts && demande.historiqueStatuts.length > 0" class="history-section">
          <h3>⏱️ Historique</h3>
          <div class="history-timeline">
            <div v-for="(item, idx) in demande.historiqueStatuts" :key="idx" class="history-item">
              <div class="history-marker"></div>
              <div class="history-content">
                <div class="history-status">{{ item.statut }}</div>
                <div class="history-date">{{ formatDateTime(item.dateStatut) }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Message d'attente -->
      <div v-if="loading" class="loading-message">
        ⏳ Chargement...
      </div>

      <!-- Message d'erreur global -->
      <div v-if="error && !route.params.numeroDemande" class="error-message">
        ⚠️ {{ error }}
      </div>
      <div v-if="error && route.params.numeroDemande" class="error-message">
        ❌ Demande non trouvée ou erreur de serveur
      </div>

      <!-- Message initial - UNIQUEMENT si pas d'ID dans l'URL -->
      <div v-if="!demande && !loading && !error && !route.params.numeroDemande" class="initial-message">
        <p>Entrez votre numéro de demande ou votre numéro de passeport pour suivre votre demande.</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { API_BASE_URL } from '../config'

const route = useRoute()
const searchCriteria = ref('')
const loading = ref(false)
const error = ref(null)
const demande = ref(null)

// Charger la demande au montage si le paramètre est dans l'URL
onMounted(() => {
  if (route.params.numeroDemande) {
    searchCriteria.value = route.params.numeroDemande
    performSearch()
  }
})

const performSearch = async () => {
  if (!searchCriteria.value.trim()) {
    error.value = 'Veuillez entrer un numéro'
    return
  }

  loading.value = true
  error.value = null
  demande.value = null

  try {
    const response = await fetch(`${API_BASE_URL}/api/search`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        searchCriteria: searchCriteria.value
      })
    })

    if (!response.ok) {
      const errorData = await response.json()
      error.value = errorData.error || 'Demande non trouvée'
      return
    }

    const result = await response.json()
    demande.value = result.demandeEnEvidence || result.autresDemandesRelatives?.[0]
  } catch (err) {
    error.value = 'Erreur de connexion au serveur'
    console.error('Erreur:', err)
  } finally {
    loading.value = false
  }
}

const formatDate = (dateString) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  return date.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  })
}

const formatDateTime = (dateString) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  return date.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const getStatusClass = (statut) => {
  if (!statut) return 'pending'
  const normalized = statut.toUpperCase()
  if (normalized.includes('APPROUVE')) return 'approved'
  if (normalized.includes('REFUSE')) return 'refused'
  return 'pending'
}

const getStatusIcon = (statut) => {
  if (!statut) return '⏳'
  const normalized = statut.toUpperCase()
  if (normalized.includes('APPROUVE')) return '✅'
  if (normalized.includes('REFUSE')) return '❌'
  return '⏳'
}
</script>

<style scoped>
* {
  box-sizing: border-box;
}

.track-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.track-wrapper {
  max-width: 900px;
  margin: 0 auto;
}

.track-header {
  text-align: center;
  color: white;
  margin-bottom: 40px;
}

.track-header h1 {
  font-size: 2.2em;
  margin: 0;
  font-weight: 700;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.subtitle {
  font-size: 1.05em;
  margin-top: 10px;
  opacity: 0.95;
}

.search-form {
  background: white;
  padding: 30px;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
  margin-bottom: 30px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  margin-bottom: 10px;
  color: #333;
  font-weight: 600;
}

.search-input {
  width: 100%;
  padding: 14px 18px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 16px;
  transition: all 0.3s;
  margin-bottom: 15px;
}

.search-input:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.search-button {
  width: 100%;
  padding: 14px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

.search-button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6);
}

.search-button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.error-message {
  background-color: #fee;
  color: #c33;
  padding: 15px;
  border-radius: 8px;
  margin-top: 15px;
  border-left: 4px solid #c33;
}

.track-result {
  animation: slideUp 0.5s ease-out;
}

.status-section {
  background: white;
  padding: 30px;
  border-radius: 12px;
  margin-bottom: 20px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

.status-card h2 {
  margin: 0 0 20px 0;
  color: #333;
  font-size: 1.8em;
}

.status-display {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 20px;
  border-radius: 8px;
  font-size: 1.3em;
  font-weight: 600;
}

.status-display.approved {
  background: #d4edda;
  color: #155724;
}

.status-display.refused {
  background: #f8d7da;
  color: #721c24;
}

.status-display.pending {
  background: #fff3cd;
  color: #856404;
}

.status-icon {
  font-size: 1.5em;
}

.demandeur-section {
  background: white;
  padding: 30px;
  border-radius: 12px;
  margin-bottom: 20px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

.demandeur-section h3,
.history-section h3 {
  margin: 0 0 20px 0;
  color: #333;
  font-size: 1.3em;
}

.info-block {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 15px;
}

.info-pair {
  display: flex;
  flex-direction: column;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 6px;
  border-left: 3px solid #667eea;
}

.info-key {
  font-weight: 600;
  color: #666;
  font-size: 0.9em;
  margin-bottom: 4px;
}

.info-val {
  color: #333;
  font-size: 1em;
}

.history-section {
  background: white;
  padding: 30px;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

.history-timeline {
  position: relative;
  padding-left: 30px;
}

.history-timeline::before {
  content: '';
  position: absolute;
  left: 5px;
  top: 0;
  bottom: 0;
  width: 2px;
  background: #667eea;
}

.history-item {
  display: flex;
  gap: 15px;
  margin-bottom: 20px;
  position: relative;
}

.history-marker {
  position: absolute;
  left: -27px;
  top: 5px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #667eea;
  border: 3px solid white;
  box-shadow: 0 0 0 2px #667eea;
}

.history-content {
  flex: 1;
}

.history-status {
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
}

.history-date {
  font-size: 0.9em;
  color: #999;
}

.loading-message,
.initial-message {
  background: white;
  padding: 40px;
  border-radius: 12px;
  text-align: center;
  color: #666;
  font-size: 1.1em;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 768px) {
  .track-header h1 {
    font-size: 1.8em;
  }

  .info-block {
    grid-template-columns: 1fr;
  }

  .search-button {
    font-size: 14px;
    padding: 12px;
  }
}
</style>
