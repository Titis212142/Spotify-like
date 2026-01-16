import React, { useState, useEffect, useRef } from "react";
import "./JamRoom.css";
import SearchBar from "./SearchBar";
import Queue from "./Queue";
import Player from "./Player";
import UsersList from "./UsersList";
import { FiLogOut, FiUsers } from "react-icons/fi";

const JamRoom = ({ socket, user, roomId, onLeave }) => {
  const [jamState, setJamState] = useState({
    queue: [],
    currentTrack: null,
    isPlaying: false,
    currentTime: 0,
    volume: 1.0,
    users: [],
  });
  const [searchResults, setSearchResults] = useState([]);
  const [localVolume, setLocalVolume] = useState(() => {
    // Charger le volume depuis localStorage
    const saved = localStorage.getItem("soundflow_volume");
    return saved ? parseFloat(saved) : 1.0;
  });
  const audioRef = useRef(null);

  useEffect(() => {
    if (!socket) return;

    // Écouter les événements Socket.io
    socket.on("jam-state", (state) => {
      setJamState(state);
      if (state.currentTrack && audioRef.current) {
        loadTrack(state.currentTrack);
      }
    });

    socket.on("queue-updated", (queue) => {
      setJamState((prev) => ({ ...prev, queue }));
    });

    socket.on("playback-state", ({ isPlaying, currentTrack, currentTime }) => {
      setJamState((prev) => ({
        ...prev,
        isPlaying,
        currentTrack,
        currentTime,
      }));

      if (audioRef.current) {
        if (isPlaying) {
          audioRef.current.play().catch(console.error);
        } else {
          audioRef.current.pause();
        }
        if (currentTime !== undefined) {
          audioRef.current.currentTime = currentTime / 1000;
        }
      }
    });

    socket.on("seek", ({ time }) => {
      if (audioRef.current) {
        audioRef.current.currentTime = time / 1000;
      }
    });

    socket.on(
      "track-changed",
      ({ currentTrack, queue, isPlaying, currentTime }) => {
        setJamState((prev) => ({
          ...prev,
          currentTrack,
          queue,
          isPlaying,
          currentTime: currentTime || 0,
        }));
        if (currentTrack) {
          loadTrack(currentTrack);
        }
      }
    );

    socket.on("volume-changed", ({ volume }) => {
      setJamState((prev) => ({ ...prev, volume }));
      if (audioRef.current) {
        audioRef.current.volume = volume;
      }
    });

    socket.on("user-joined", (data) => {
      console.log("User joined:", data);
      setJamState((prev) => ({
        ...prev,
        users: [
          ...prev.users,
          { username: data.username, userId: data.userId },
        ],
      }));
    });

    socket.on("user-left", (data) => {
      console.log("User left:", data);
      if (data.users) {
        setJamState((prev) => ({ ...prev, users: data.users }));
      }
    });

    return () => {
      socket.off("jam-state");
      socket.off("queue-updated");
      socket.off("playback-state");
      socket.off("seek");
      socket.off("track-changed");
      socket.off("volume-changed");
      socket.off("user-joined");
      socket.off("user-left");
    };
  }, [socket]);

  // Gérer la lecture audio
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => {
      const currentTime = Math.floor(audio.currentTime * 1000);
      socket.emit("time-update", { roomId, time: currentTime });
      setJamState((prev) => ({ ...prev, currentTime }));
    };

    const handleEnded = () => {
      socket.emit("next-track", { roomId });
    };

    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("ended", handleEnded);

    return () => {
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("ended", handleEnded);
    };
  }, [socket, roomId]);

  const loadTrack = (track) => {
    if (!audioRef.current) return;

    // Pour YouTube, utiliser l'embed URL
    if (track.youtubeId || track.embedUrl) {
      // YouTube sera géré par le composant Player avec un iframe
      return;
    } else if (track.previewUrl) {
      audioRef.current.src = track.previewUrl;
      audioRef.current.load();
    }
  };

  const handleAddToQueue = (track) => {
    socket.emit("add-to-queue", { roomId, track });
    setSearchResults([]);
  };

  const handleRemoveFromQueue = (trackId) => {
    socket.emit("remove-from-queue", { roomId, trackId });
  };

  const handleReorderQueue = (fromIndex, toIndex) => {
    socket.emit("reorder-queue", { roomId, fromIndex, toIndex });
  };

  const handlePlayTrack = (track) => {
    // Déplacer la musique en première position et la lancer
    socket.emit("play-track", { roomId, track });
  };

  const handlePlay = () => {
    if (jamState.queue.length > 0 && !jamState.currentTrack) {
      // Charger la première musique de la file
      socket.emit("next-track", { roomId });
    } else if (jamState.currentTrack) {
      // Reprendre la lecture
      socket.emit("play", { roomId });
    }
  };

  const handlePause = () => {
    socket.emit("pause", { roomId });
  };

  const handleNext = () => {
    socket.emit("next-track", { roomId });
  };

  const handleSeek = (time) => {
    socket.emit("seek", { roomId, time });
  };

  const handleVolumeChange = (volume) => {
    // Le volume est maintenant local uniquement
    setLocalVolume(volume);
    localStorage.setItem("soundflow_volume", volume.toString());
  };

  // Raccourcis clavier
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ignorer si on est dans un input
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") {
        return;
      }

      switch (e.key) {
        case "ArrowUp":
          e.preventDefault();
          setLocalVolume((prev) => {
            const newVolume = Math.min(1.0, prev + 0.05);
            localStorage.setItem("soundflow_volume", newVolume.toString());
            return newVolume;
          });
          break;
        case "ArrowDown":
          e.preventDefault();
          setLocalVolume((prev) => {
            const newVolume = Math.max(0, prev - 0.05);
            localStorage.setItem("soundflow_volume", newVolume.toString());
            return newVolume;
          });
          break;
        case " ":
          e.preventDefault();
          if (jamState.isPlaying) {
            handlePause();
          } else {
            handlePlay();
          }
          break;
        case "ArrowRight":
          e.preventDefault();
          handleNext();
          break;
        default:
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jamState.isPlaying]);

  const handleTimeUpdate = (time) => {
    // Mettre à jour le temps localement et envoyer au serveur
    setJamState((prev) => {
      // Toujours mettre à jour le temps pour la barre de progression
      // Envoyer au serveur seulement toutes les secondes pour éviter le spam
      if (Math.abs(prev.currentTime - time) >= 1000) {
        socket.emit("time-update", { roomId, time });
      }
      return { ...prev, currentTime: time };
    });
  };

  return (
    <div className="jam-room">
      <div className="jam-header">
        <div className="header-left">
          <h2>SoundFlow</h2>
          <div className="room-info">
            <span className="room-id">Session: {roomId}</span>
            <div className="users-count">
              <FiUsers /> {jamState.users.length} utilisateur
              {jamState.users.length > 1 ? "s" : ""}
            </div>
          </div>
        </div>
        <button className="leave-button" onClick={onLeave}>
          <FiLogOut /> Quitter
        </button>
      </div>

      <div className="jam-content">
        <div className="jam-main">
          <SearchBar
            onSearch={setSearchResults}
            onAddToQueue={handleAddToQueue}
            searchResults={searchResults}
          />

          <div className="queue-section">
            <Queue
              queue={jamState.queue}
              currentTrack={jamState.currentTrack}
              onRemove={handleRemoveFromQueue}
              currentUser={user.username}
              onPlayTrack={handlePlayTrack}
              onReorder={handleReorderQueue}
            />
            <UsersList users={jamState.users} currentUser={user.username} />
          </div>
        </div>

        <Player
          currentTrack={jamState.currentTrack}
          isPlaying={jamState.isPlaying}
          currentTime={jamState.currentTime}
          volume={localVolume}
          onPlay={handlePlay}
          onPause={handlePause}
          onNext={handleNext}
          onSeek={handleSeek}
          onVolumeChange={handleVolumeChange}
          onTimeUpdate={handleTimeUpdate}
          audioRef={audioRef}
          nextTrack={jamState.queue.length > 0 ? jamState.queue[0] : null}
        />
      </div>
    </div>
  );
};

export default JamRoom;
