<template>
  <div class="search-container">
    <div class="search-wrapper">
      <!-- En-tête et formulaire de recherche -->
      <header class="search-header">
        <h1>🔍 Suivi de Demande de Visa -  3371- 3265 - 3273</h1>
        <p class="subtitle">Recherchez par numéro de demande ou numéro de passeport</p>
      </header>

      <div class="search-form">
        <form @submit.prevent="performSearch">
          <div class="form-group">
            <input 
              v-model="searchCriteria" 
              type="text" 
              placeholder="Ex: DEMANDE-000002 ou numéro de passeport"
              @keyup.enter="performSearch"
              class="search-input"
            />
          </div>
          <button type="submit" :disabled="loading" class="search-button">
            <span v-if="!loading">🔎 Rechercher</span>
            <span v-else>⏳ Recherche en cours...</span>
          </button>
        </form>

        <!-- Messages d'erreur -->
        <div v-if="error" class="error-message">
          ⚠️ {{ error }}
        </div>
      </div>

      <!-- Résultats de recherche -->
      <div v-if="searchResults" class="search-results">
        <!-- Résumé statistique -->
        <div class="stats-summary">
          <div class="stat-box">
            <span class="stat-number">{{ searchResults.totalDemandesFound }}</span>
            <span class="stat-label">Demande(s) trouvée(s)</span>
          </div>
          <div class="stat-box success">
            <span class="stat-number">{{ searchResults.nombreDemandesApprouvees }}</span>
            <span class="stat-label">Approuvée(s)</span>
          </div>
          <div class="stat-box danger">
            <span class="stat-number">{{ searchResults.nombreDemandesRefusees }}</span>
            <span class="stat-label">Refusée(s)</span>
          </div>
          <div class="stat-box warning">
            <span class="stat-number">{{ searchResults.nombreDemandesEnCours }}</span>
            <span class="stat-label">En cours</span>
          </div>
        </div>

        <!-- Informations du demandeur -->
        <div v-if="demandeurInfo" class="demandeur-info">
          <h2>👤 Informations du Demandeur</h2>
          <div class="demandeur-card">
            <div class="info-grid">
              <div class="info-item">
                <span class="info-label">Nom Complet:</span>
                <span class="info-value">{{ demandeurInfo.prenomDemandeur }} {{ demandeurInfo.nomDemandeur }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Nom de Naissance:</span>
                <span class="info-value">{{ demandeurInfo.nomNaissance || '-' }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Numéro Passeport:</span>
                <span class="info-value">{{ demandeurInfo.numeroPasport }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Date de Naissance:</span>
                <span class="info-value">{{ formatDate(demandeurInfo.dateNaissance) }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Email:</span>
                <span class="info-value">{{ demandeurInfo.email || '-' }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Téléphone:</span>
                <span class="info-value">{{ demandeurInfo.telephone || '-' }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Nationalité:</span>
                <span class="info-value">{{ demandeurInfo.nationalite || '-' }}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Situation Matrimoniale:</span>
                <span class="info-value">{{ demandeurInfo.situationMatrimoniale || '-' }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Journal d'activité -->
        <div v-if="journalActivites.length > 0" class="journal-section">
          <h2>📝 Journal d'Activité</h2>
          <div class="journal-list">
            <div v-for="(activite, index) in journalActivites" :key="index" class="journal-item">
              <div class="journal-date">{{ formatDateTime(activite.dateAction) }}</div>
              <div class="journal-event">{{ formatEventCode(activite.typeEvenement) }}</div>
            </div>
          </div>
        </div>

        <!-- Demande principale (si recherche par numéro de demande) -->
        <div v-if="searchResults.demandeEnEvidence" class="demande-principale-section">
          <h2>📋 Demande Principale</h2>
          <DemandCard :demande="searchResults.demandeEnEvidence" :is-main="true" />
        </div>

        <!-- Toutes les demandes du demandeur -->
        <div v-if="allDemandes.length > 0" class="all-demandes-section">
          <h2>📂 Toutes les Demandes du Demandeur ({{ allDemandes.length }})</h2>
          
          <!-- Grouper par statut -->
          <div v-if="demandesByStatus.approuvees.length > 0" class="status-group">
            <h3 class="status-title approved">✅ Demandes Approuvées ({{ demandesByStatus.approuvees.length }})</h3>
            <DemandCard 
              v-for="demande in demandesByStatus.approuvees" 
              :key="demande.demandeId" 
              :demande="demande" 
            />
          </div>

          <div v-if="demandesByStatus.refusees.length > 0" class="status-group">
            <h3 class="status-title refused">❌ Demandes Refusées ({{ demandesByStatus.refusees.length }})</h3>
            <DemandCard 
              v-for="demande in demandesByStatus.refusees" 
              :key="demande.demandeId" 
              :demande="demande" 
            />
          </div>

          <div v-if="demandesByStatus.enCours.length > 0" class="status-group">
            <h3 class="status-title pending">⏳ Demandes En Cours ({{ demandesByStatus.enCours.length }})</h3>
            <DemandCard 
              v-for="demande in demandesByStatus.enCours" 
              :key="demande.demandeId" 
              :demande="demande" 
            />
          </div>

          <div v-if="allDemandes.length === 0" class="no-results">
            Aucune demande trouvée
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import DemandCard from './DemandCard.vue'
import { API_BASE_URL } from '../config'

const searchCriteria = ref('')
const loading = ref(false)
const error = ref(null)
const searchResults = ref(null)

const allDemandes = computed(() => {
  if (!searchResults.value) return []
  const result = []
  if (searchResults.value.demandeEnEvidence) {
    result.push(searchResults.value.demandeEnEvidence)
  }
  if (searchResults.value.autresDemandesRelatives) {
    result.push(...searchResults.value.autresDemandesRelatives)
  }
  return result.sort((a, b) => new Date(b.dateDemande) - new Date(a.dateDemande))
})

const demandeurInfo = computed(() => {
  if (!searchResults.value) return null
  return searchResults.value.demandeEnEvidence || (searchResults.value.autresDemandesRelatives?.[0])
})

const journalActivites = computed(() => {
  if (!demandeurInfo.value || !demandeurInfo.value.journalActivites) return []
  return demandeurInfo.value.journalActivites.sort((a, b) => 
    new Date(b.dateAction) - new Date(a.dateAction)
  )
})

const demandesByStatus = computed(() => {
  const groupes = {
    approuvees: [],
    refusees: [],
    enCours: []
  }
  
  allDemandes.value.forEach(demande => {
    if (demande.statutActuel.includes('APPROUVE')) {
      groupes.approuvees.push(demande)
    } else if (demande.statutActuel.includes('REFUSE')) {
      groupes.refusees.push(demande)
    } else {
      groupes.enCours.push(demande)
    }
  })
  
  return groupes
})

const performSearch = async () => {
  if (!searchCriteria.value.trim()) {
    error.value = 'Veuillez entrer un critère de recherche'
    return
  }

  loading.value = true
  error.value = null
  searchResults.value = null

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
      error.value = errorData.error || 'Erreur lors de la recherche'
      return
    }

    searchResults.value = await response.json()
  } catch (err) {
    error.value = 'Erreur de connexion au serveur: ' + err.message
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

const formatEventCode = (code) => {
  const eventMap = {
    'CREATION DEMANDE': '🆕 Création de Demande',
    'DUPLICATA': '📋 Duplicata',
    'TRANSFERT_VISA': '➡️ Transfert de Visa',
    'NOUVEAU_TITRE_SANS_DONNEE_ANTERIEURE': '📜 Nouveau Titre (sans données antérieures)',
    'RECHERCHE_ANTECEDENTS': '🔍 Recherche d\'Antécédents',
    'AUTO_DECISION_SANS_ANTERIEURS': '✓ Auto-décision (sans antérieurs)',
    'CREATION_DEMANDE_BASE': '🆕 Création Demande Base'
  }
  return eventMap[code] || code
}
</script>

<style scoped>
* {
  box-sizing: border-box;
}

.search-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.search-wrapper {
  max-width: 1200px;
  margin: 0 auto;
}

.search-header {
  text-align: center;
  color: white;
  margin-bottom: 40px;
  animation: slideDown 0.6s ease-out;
}

.search-header h1 {
  font-size: 2.5em;
  margin: 0;
  font-weight: 700;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.subtitle {
  font-size: 1.1em;
  margin-top: 10px;
  opacity: 0.95;
}

.search-form {
  background: white;
  padding: 30px;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
  margin-bottom: 40px;
}

.form-group {
  display: flex;
  gap: 10px;
  margin-bottom: 15px;
}

.search-input {
  flex: 1;
  padding: 14px 18px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 16px;
  transition: all 0.3s;
}

.search-input:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}

.search-button {
  padding: 14px 32px;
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

.search-results {
  animation: fadeIn 0.5s ease-out;
}

.stats-summary {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
  margin-bottom: 40px;
}

.stat-box {
  background: white;
  padding: 20px;
  border-radius: 12px;
  text-align: center;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  transition: all 0.3s;
}

.stat-box:hover {
  transform: translateY(-5px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
}

.stat-box.success { border-top: 4px solid #28a745; }
.stat-box.danger { border-top: 4px solid #dc3545; }
.stat-box.warning { border-top: 4px solid #ffc107; }

.stat-number {
  display: block;
  font-size: 2.5em;
  font-weight: 700;
  color: #667eea;
  margin-bottom: 8px;
}

.stat-label {
  display: block;
  font-size: 0.95em;
  color: #666;
  font-weight: 500;
}

.demandeur-info {
  background: white;
  padding: 30px;
  border-radius: 12px;
  margin-bottom: 40px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

.demandeur-info h2 {
  color: #333;
  margin-top: 0;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 2px solid #667eea;
}

.demandeur-card {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 8px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}

.info-item {
  display: flex;
  flex-direction: column;
}

.info-label {
  font-weight: 700;
  color: #555;
  font-size: 0.9em;
  margin-bottom: 6px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.info-value {
  color: #333;
  font-size: 1.05em;
  padding: 8px;
  background: white;
  border-radius: 6px;
  border-left: 3px solid #667eea;
  padding-left: 12px;
}

.demande-principale-section,
.all-demandes-section {
  margin-bottom: 40px;
}

.demande-principale-section h2,
.all-demandes-section h2 {
  color: white;
  margin-top: 0;
  margin-bottom: 20px;
  font-size: 1.8em;
}

.journal-section {
  background: white;
  padding: 30px;
  border-radius: 12px;
  margin-bottom: 40px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

.journal-section h2 {
  color: #333;
  margin-top: 0;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 2px solid #667eea;
}

.journal-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.journal-item {
  display: flex;
  gap: 15px;
  padding: 15px;
  background: #f8f9fa;
  border-radius: 8px;
  border-left: 4px solid #667eea;
  transition: all 0.3s;
}

.journal-item:hover {
  background: #f0f4ff;
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.2);
}

.journal-date {
  min-width: 180px;
  font-weight: 600;
  color: #667eea;
  font-size: 0.9em;
}

.journal-event {
  color: #333;
  font-size: 0.95em;
  flex: 1;
}

.status-group {
  margin-bottom: 30px;
}

.status-title {
  color: white;
  margin: 0 0 15px 0;
  font-size: 1.3em;
  padding-bottom: 10px;
  border-bottom: 2px solid rgba(255, 255, 255, 0.3);
}

.status-title.approved { color: #28a745; }
.status-title.refused { color: #dc3545; }
.status-title.pending { color: #ffc107; }

.no-results {
  text-align: center;
  padding: 60px 20px;
  color: white;
  font-size: 1.2em;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@media (max-width: 768px) {
  .search-header h1 {
    font-size: 1.8em;
  }

  .form-group {
    flex-direction: column;
  }

  .search-button {
    width: 100%;
  }

  .info-grid {
    grid-template-columns: 1fr;
  }
}
</style>
