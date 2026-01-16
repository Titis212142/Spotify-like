const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
require('dotenv').config();
const { cleanupExpiredSessions } = require('./utils');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

// Routes API
app.use('/api/youtube', require('./routes/youtube'));

// Stockage des sessions de jam
const jamSessions = new Map();

// Structure d'une session
class JamSession {
  constructor(roomId, hostId) {
    this.roomId = roomId;
    this.hostId = hostId;
    this.users = new Map(); // socketId -> {username, userId}
    this.queue = [];
    this.currentTrack = null;
    this.isPlaying = false;
    this.currentTime = 0;
    this.volume = 1.0;
    this.createdAt = Date.now();
    this.isProcessingNextTrack = false; // Flag pour éviter les appels multiples
  }

  addUser(socketId, userData) {
    this.users.set(socketId, userData);
  }

  removeUser(socketId) {
    this.users.delete(socketId);
  }

  addToQueue(track) {
    this.queue.push({
      ...track,
      addedBy: track.addedBy,
      addedAt: Date.now()
    });
  }

  removeFromQueue(trackId) {
    this.queue = this.queue.filter(track => {
      // Vérifier à la fois id et youtubeId pour la compatibilité
      return track.id !== trackId && track.youtubeId !== trackId;
    });
  }

  reorderQueue(fromIndex, toIndex) {
    if (fromIndex < 0 || fromIndex >= this.queue.length || 
        toIndex < 0 || toIndex >= this.queue.length) {
      return false;
    }
    
    const [movedTrack] = this.queue.splice(fromIndex, 1);
    this.queue.splice(toIndex, 0, movedTrack);
    return true;
  }

  nextTrack() {
    if (this.queue.length > 0) {
      // Retirer seulement le premier élément de la queue
      this.currentTrack = this.queue.shift();
      this.currentTime = 0;
      return this.currentTrack;
    }
    // Si la queue est vide, garder la musique actuelle mais arrêter la lecture
    // Ne pas mettre currentTrack à null pour éviter de perdre l'info
    return null;
  }

  toJSON() {
    return {
      roomId: this.roomId,
      hostId: this.hostId,
      users: Array.from(this.users.values()),
      queue: this.queue,
      currentTrack: this.currentTrack,
      isPlaying: this.isPlaying,
      currentTime: this.currentTime,
      volume: this.volume
    };
  }
}

// Routes API
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: Date.now() });
});

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Rejoindre une session de jam
  socket.on('join-jam', ({ roomId, username, userId }) => {
    let session = jamSessions.get(roomId);
    
    if (!session) {
      // Créer une nouvelle session
      session = new JamSession(roomId, socket.id);
      jamSessions.set(roomId, session);
    }

    session.addUser(socket.id, { username, userId, socketId: socket.id });
    socket.join(roomId);

    // Envoyer l'état actuel de la session avec le temps réel si une musique est en cours
    const state = session.toJSON();
    // Si une musique est en cours, inclure le temps actuel pour synchronisation
    if (state.currentTrack && state.isPlaying) {
      // Le temps est déjà dans session.currentTime, mais on s'assure qu'il est à jour
      state.currentTime = session.currentTime;
    }
    socket.emit('jam-state', state);
    
    // Notifier les autres utilisateurs
    socket.to(roomId).emit('user-joined', {
      username,
      userId,
      totalUsers: session.users.size
    });

    console.log(`${username} joined jam ${roomId}`);
  });

  // Ajouter une musique à la file d'attente
  socket.on('add-to-queue', ({ roomId, track }) => {
    const session = jamSessions.get(roomId);
    if (session) {
      session.addToQueue({
        ...track,
        addedBy: session.users.get(socket.id)?.username || 'Unknown'
      });
      
      // Diffuser la mise à jour à tous les utilisateurs de la session
      io.to(roomId).emit('queue-updated', session.queue);
    }
  });

  // Retirer une musique de la file d'attente
  socket.on('remove-from-queue', ({ roomId, trackId }) => {
    const session = jamSessions.get(roomId);
    if (session) {
      session.removeFromQueue(trackId);
      io.to(roomId).emit('queue-updated', session.queue);
    }
  });

  // Réorganiser la file d'attente
  socket.on('reorder-queue', ({ roomId, fromIndex, toIndex }) => {
    const session = jamSessions.get(roomId);
    if (session) {
      if (session.reorderQueue(fromIndex, toIndex)) {
        io.to(roomId).emit('queue-updated', session.queue);
      }
    }
  });

  // Lancer une musique spécifique
  socket.on('play-track', ({ roomId, track }) => {
    const session = jamSessions.get(roomId);
    if (session) {
      // Retirer la musique de la file si elle y est
      session.removeFromQueue(track.id || track.youtubeId);
      
      // Si une musique est en cours, la remettre en file d'attente
      if (session.currentTrack) {
        session.addToQueue(session.currentTrack);
      }
      
      // Lancer la nouvelle musique
      session.currentTrack = track;
      session.isPlaying = true;
      session.currentTime = 0;
      
      io.to(roomId).emit('track-changed', {
        currentTrack: track,
        queue: session.queue,
        isPlaying: true,
        currentTime: 0
      });
    }
  });

  // Contrôles de lecture
  socket.on('play', ({ roomId }) => {
    const session = jamSessions.get(roomId);
    if (session) {
      session.isPlaying = true;
      io.to(roomId).emit('playback-state', {
        isPlaying: true,
        currentTrack: session.currentTrack,
        currentTime: session.currentTime
      });
    }
  });

  socket.on('pause', ({ roomId }) => {
    const session = jamSessions.get(roomId);
    if (session) {
      session.isPlaying = false;
      io.to(roomId).emit('playback-state', {
        isPlaying: false,
        currentTrack: session.currentTrack,
        currentTime: session.currentTime
      });
    }
  });

  socket.on('seek', ({ roomId, time }) => {
    const session = jamSessions.get(roomId);
    if (session) {
      session.currentTime = time;
      socket.to(roomId).emit('seek', { time });
    }
  });

  socket.on('next-track', ({ roomId }) => {
    const session = jamSessions.get(roomId);
    if (session) {
      // Éviter les appels multiples simultanés
      if (session.isProcessingNextTrack) {
        return;
      }
      
      session.isProcessingNextTrack = true;
      
      // Vérifier qu'il y a bien une musique en cours avant de passer à la suivante
      // Cela évite de retirer des musiques de la queue si onNext est appelé plusieurs fois
      if (!session.currentTrack && session.queue.length === 0) {
        // Rien à faire, pas de musique en cours et queue vide
        session.isProcessingNextTrack = false;
        return;
      }
      
      const nextTrack = session.nextTrack();
      if (nextTrack) {
        session.isPlaying = true; // Auto-play la nouvelle piste
        session.currentTime = 0;
        io.to(roomId).emit('track-changed', {
          currentTrack: nextTrack,
          queue: session.queue,
          isPlaying: true,
          currentTime: 0
        });
      } else {
        // Pas de musique suivante, arrêter la lecture mais garder currentTrack
        session.isPlaying = false;
        session.currentTime = 0;
        io.to(roomId).emit('track-changed', {
          currentTrack: session.currentTrack, // Garder la musique actuelle
          queue: session.queue,
          isPlaying: false,
          currentTime: 0
        });
      }
      
      // Réinitialiser le flag après un court délai
      setTimeout(() => {
        session.isProcessingNextTrack = false;
      }, 1000);
    }
  });

  socket.on('set-volume', ({ roomId, volume }) => {
    const session = jamSessions.get(roomId);
    if (session) {
      session.volume = volume;
      socket.to(roomId).emit('volume-changed', { volume });
    }
  });

  // Synchronisation du temps de lecture
  socket.on('time-update', ({ roomId, time }) => {
    const session = jamSessions.get(roomId);
    if (session) {
      session.currentTime = time;
    }
  });

  // Déconnexion
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    
    // Retirer l'utilisateur de toutes les sessions
    for (const [roomId, session] of jamSessions.entries()) {
      if (session.users.has(socket.id)) {
        session.removeUser(socket.id);
        
        // Si c'est l'hôte et qu'il n'y a plus d'utilisateurs, supprimer la session
        if (session.hostId === socket.id && session.users.size === 0) {
          jamSessions.delete(roomId);
        } else {
          // Notifier les autres utilisateurs
          io.to(roomId).emit('user-left', {
            totalUsers: session.users.size,
            users: Array.from(session.users.values())
          });
        }
        break;
      }
    }
  });
});

// Nettoyer les sessions expirées toutes les heures
setInterval(() => {
  cleanupExpiredSessions(jamSessions);
}, 60 * 60 * 1000); // 1 heure

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`YouTube API: ${process.env.YOUTUBE_API_KEY ? 'Configured' : 'Not configured - Please set YOUTUBE_API_KEY in .env'}`);
});
