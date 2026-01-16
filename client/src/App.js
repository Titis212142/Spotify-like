import React, { useState, useEffect } from 'react';
import io from 'socket.io-client';
import './App.css';
import LoginScreen from './components/LoginScreen';
import JamRoom from './components/JamRoom';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

function App() {
  const [socket, setSocket] = useState(null);
  const [user, setUser] = useState(null);
  const [roomId, setRoomId] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  // Charger les données utilisateur depuis localStorage au démarrage
  useEffect(() => {
    const savedUser = localStorage.getItem('soundflow_user');
    const savedRoomId = localStorage.getItem('soundflow_roomId');
    
    if (savedUser) {
      try {
        const userData = JSON.parse(savedUser);
        setUser(userData);
        if (savedRoomId) {
          setRoomId(savedRoomId);
        }
      } catch (e) {
        console.error('Error loading saved user:', e);
      }
    }
  }, []);

  useEffect(() => {
    // Initialiser la connexion Socket.io
    const newSocket = io(API_URL);
    
    newSocket.on('connect', () => {
      console.log('Connected to server');
      setIsConnected(true);
      
      // Si on a un utilisateur sauvegardé, rejoindre automatiquement
      const savedUser = localStorage.getItem('soundflow_user');
      const savedRoomId = localStorage.getItem('soundflow_roomId');
      
      if (savedUser && savedRoomId) {
        try {
          const userData = JSON.parse(savedUser);
          newSocket.emit('join-jam', {
            roomId: savedRoomId,
            username: userData.username,
            userId: userData.userId
          });
          setUser(userData);
          setRoomId(savedRoomId);
        } catch (e) {
          console.error('Error auto-joining:', e);
        }
      }
    });

    newSocket.on('disconnect', () => {
      console.log('Disconnected from server');
      setIsConnected(false);
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, []);

  const handleLogin = (username, roomIdInput) => {
    // Vérifier si l'utilisateur existe déjà dans localStorage
    const savedUser = localStorage.getItem('soundflow_user');
    let userId;
    let userData;
    
    if (savedUser) {
      try {
        userData = JSON.parse(savedUser);
        // Si le nom d'utilisateur correspond, réutiliser le même userId
        if (userData.username === username) {
          userId = userData.userId;
        } else {
          // Nouveau nom d'utilisateur, créer un nouveau userId
          userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        }
      } catch (e) {
        userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      }
    } else {
      userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
    
    const finalRoomId = roomIdInput || `room_${Date.now()}`;
    userData = { username, userId };
    
    // Sauvegarder dans localStorage
    localStorage.setItem('soundflow_user', JSON.stringify(userData));
    localStorage.setItem('soundflow_roomId', finalRoomId);
    
    setUser(userData);
    setRoomId(finalRoomId);
    
    socket.emit('join-jam', {
      roomId: finalRoomId,
      username,
      userId
    });
  };

  const handleLeave = () => {
    if (socket) {
      socket.disconnect();
    }
    // Ne pas supprimer les données utilisateur, juste la room
    localStorage.removeItem('soundflow_roomId');
    setUser(null);
    setRoomId(null);
    setIsConnected(false);
  };

  if (!user || !roomId) {
    return <LoginScreen onLogin={handleLogin} isConnected={isConnected} />;
  }

  return (
    <JamRoom
      socket={socket}
      user={user}
      roomId={roomId}
      onLeave={handleLeave}
    />
  );
}

export default App;
