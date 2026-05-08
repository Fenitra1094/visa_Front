// ============================================================================
// Configuration centralisée de l'application VISA
// ============================================================================

// BACKEND_NGROK_URL - URL ngrok du backend pour accès depuis téléphone
// ============================================================================
// Laissez vide ('') pour développement local
// Quand le téléphone scanne le QR code, il doit accéder à l'API backend via ngrok aussi
// 1. Lancez: ngrok http 8085 --request-header-add "ngrok-skip-browser-warning:69"
// 2. Copiez l'URL générée (ex: https://XXXX-XXXX-XXXX.ngrok-free.app)
// 3. Remplacez la valeur ci-dessous
export const BACKEND_NGROK_URL = 'https://48f1-129-222-109-131.ngrok-free.app'

// API_BASE_URL - Détermine automatiquement quelle URL utiliser
// ============================================================================
// Déterminer quelle URL utiliser : ngrok si accès via ngrok, sinon localhost
const isAccessedViaProxy = () => {
  if (typeof window === 'undefined') return false
  return window.location.hostname.includes('ngrok')
}

export const API_BASE_URL = isAccessedViaProxy() && BACKEND_NGROK_URL 
  ? BACKEND_NGROK_URL 
  : 'http://localhost:8085'

// FRONTEND_NGROK_URL - URL ngrok du frontend pour QR Code sur téléphone
// ============================================================================
// Laissez vide ('') pour développement local - le QR code utilisera http://localhost:5173
// Pour permettre aux téléphones de scanner le QR code en remote/production:
// 1. Lancez: ngrok http 5173
// 2. Remplacez la valeur ci-dessous par l'URL ngrok générée (ex: https://YYYY-YYYY-YYYY-YYYY.ngrok-free.app)
// 3. Configurez aussi app.frontend.ngrok.url dans application.properties du backend
export const FRONTEND_NGROK_URL = ''

// Configuration par défaut
export default {
  API_BASE_URL,
  BACKEND_NGROK_URL,
  FRONTEND_NGROK_URL
}
