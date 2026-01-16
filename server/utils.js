// Utilitaires pour le serveur

/**
 * Génère un ID de session unique
 */
function generateRoomId() {
  return `room_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Formate la durée en millisecondes vers MM:SS
 */
function formatDuration(ms) {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}

/**
 * Valide un ID de session
 */
function isValidRoomId(roomId) {
  return roomId && typeof roomId === 'string' && roomId.length > 0 && roomId.length < 100;
}

/**
 * Nettoie les sessions expirées (plus de 24h sans activité)
 */
function cleanupExpiredSessions(jamSessions) {
  const now = Date.now();
  const maxAge = 24 * 60 * 60 * 1000; // 24 heures
  
  for (const [roomId, session] of jamSessions.entries()) {
    if (now - session.createdAt > maxAge && session.users.size === 0) {
      jamSessions.delete(roomId);
      console.log(`Cleaned up expired session: ${roomId}`);
    }
  }
}

module.exports = {
  generateRoomId,
  formatDuration,
  isValidRoomId,
  cleanupExpiredSessions
};
