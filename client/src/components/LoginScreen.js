import React, { useState } from "react";
import "./LoginScreen.css";

const LoginScreen = ({ onLogin, isConnected }) => {
  const [username, setUsername] = useState(() => {
    // Charger le nom d'utilisateur depuis localStorage
    const saved = localStorage.getItem("soundflow_user");
    if (saved) {
      try {
        const userData = JSON.parse(saved);
        return userData.username || "";
      } catch (e) {
        return "";
      }
    }
    return "";
  });
  const [roomId, setRoomId] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (username.trim()) {
      onLogin(username.trim(), roomId.trim() || null);
    }
  };

  return (
    <div className="login-screen">
      <div className="login-container">
        <div className="login-header">
          <h1>SoundFlow</h1>
          <p>Écoutez de la musique en synchronisation avec vos amis</p>
        </div>

        <div
          className={`connection-status ${
            isConnected ? "connected" : "disconnected"
          }`}
        >
          <span className="status-dot"></span>
          {isConnected ? "Connecté" : "Déconnecté"}
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="username">Votre nom</label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Entrez votre nom"
              required
              maxLength={20}
            />
          </div>

          <div className="form-group">
            <label htmlFor="roomId">ID de la session (optionnel)</label>
            <input
              id="roomId"
              type="text"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              placeholder="Laissez vide pour créer une nouvelle session"
            />
            <small>Partagez cet ID avec votre ami pour le rejoindre</small>
          </div>

          <button
            type="submit"
            className="login-button"
            disabled={!isConnected}
          >
            {roomId ? "Rejoindre" : "Créer une session"}
          </button>
        </form>

        <div className="login-features">
          <h3>Fonctionnalités :</h3>
          <ul>
            <li>✅ Recherche de musiques YouTube</li>
            <li>✅ File d'attente partagée</li>
            <li>✅ Synchronisation en temps réel</li>
            <li>✅ Contrôles de lecture synchronisés</li>
            <li>✅ Volume ajustable</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;
