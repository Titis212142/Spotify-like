import React, { useState } from 'react';
import './Queue.css';
import { FiMusic, FiTrash2, FiPlay, FiMove } from 'react-icons/fi';

const Queue = ({ queue, currentTrack, onRemove, currentUser, onPlayTrack, onReorder }) => {
  const [draggedIndex, setDraggedIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);
  const formatDuration = (ms) => {
    if (!ms || ms === 0) return '0:00';
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const allTracks = currentTrack ? [currentTrack, ...queue] : queue;

  const handleDragStart = (e, index) => {
    // Ne pas permettre de déplacer le currentTrack (index 0)
    if (currentTrack && index === 0) {
      e.preventDefault();
      return;
    }
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', e.target);
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    // Ne pas permettre de déplacer sur le currentTrack (index 0)
    if (currentTrack && index === 0) {
      return;
    }
    setDragOverIndex(index);
  };

  const handleDragLeave = () => {
    setDragOverIndex(null);
  };

  const handleDrop = (e, dropIndex) => {
    e.preventDefault();
    setDragOverIndex(null);
    
    // Ne pas permettre de déplacer le currentTrack ou sur le currentTrack
    if (currentTrack && (draggedIndex === 0 || dropIndex === 0)) {
      setDraggedIndex(null);
      return;
    }

    if (draggedIndex === null || draggedIndex === dropIndex) {
      setDraggedIndex(null);
      return;
    }

    // Calculer les indices dans la queue (sans le currentTrack)
    const queueStartIndex = currentTrack ? 1 : 0;
    const queueDragIndex = currentTrack ? draggedIndex - 1 : draggedIndex;
    const queueDropIndex = currentTrack ? dropIndex - 1 : dropIndex;

    // Réorganiser la queue
    if (onReorder && queueDragIndex >= 0 && queueDropIndex >= 0) {
      onReorder(queueDragIndex, queueDropIndex);
    }

    setDraggedIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  if (allTracks.length === 0) {
    return (
      <div className="queue-container">
        <h3>File d'attente</h3>
        <div className="queue-empty">
          <FiMusic className="empty-icon" />
          <p>La file d'attente est vide</p>
          <span>Ajoutez des musiques depuis la recherche</span>
        </div>
      </div>
    );
  }

  return (
    <div className="queue-container">
      <h3>File d'attente ({allTracks.length})</h3>
      <div className="queue-list">
        {allTracks.map((track, index) => {
          const isCurrent = index === 0 && currentTrack;
          return (
            <div
              key={`${track.id || track.youtubeId}-${index}`}
              className={`queue-item ${isCurrent ? 'current' : ''} ${draggedIndex === index ? 'dragging' : ''} ${dragOverIndex === index ? 'drag-over' : ''}`}
              draggable={!isCurrent}
              onDragStart={(e) => handleDragStart(e, index)}
              onDragOver={(e) => handleDragOver(e, index)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, index)}
              onDragEnd={handleDragEnd}
            >
              <div className="queue-item-number">
                {isCurrent ? (
                  <FiPlay className="playing-icon" />
                ) : (
                  <>
                    <FiMove className="drag-handle" title="Glisser pour réorganiser" />
                    <span className="queue-number">{index}</span>
                  </>
                )}
              </div>
              <div className="queue-item-art">
                {track.albumArt ? (
                  <img 
                    src={track.albumArt} 
                    alt={track.album}
                    loading="lazy"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                ) : null}
                <div className="queue-art-placeholder" style={{ display: track.albumArt ? 'none' : 'flex' }}>
                  <FiMusic />
                </div>
              </div>
              <div className="queue-item-info">
                <div className="queue-item-title">{track.name}</div>
                <div className="queue-item-artist">{track.artists}</div>
                {track.addedBy && (
                  <div className="queue-item-added">
                    Ajouté par {track.addedBy}
                    {track.addedBy === currentUser && ' (vous)'}
                  </div>
                )}
              </div>
              <div className="queue-item-duration">
                {track.duration ? formatDuration(track.duration) : '--:--'}
              </div>
              <div className="queue-item-actions">
                {!isCurrent && (
                  <>
                    <button
                      className="queue-play-button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onPlayTrack) {
                          onPlayTrack(track);
                        }
                      }}
                      title="Lancer cette musique"
                    >
                      <FiPlay />
                    </button>
                    <button
                      className="queue-remove-button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (track.id) {
                          onRemove(track.id);
                        } else if (track.youtubeId) {
                          onRemove(track.youtubeId);
                        }
                      }}
                      title="Retirer de la file"
                    >
                      <FiTrash2 />
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Queue;
