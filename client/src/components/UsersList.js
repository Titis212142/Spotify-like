import React from 'react';
import './UsersList.css';
import { FiUser } from 'react-icons/fi';

const UsersList = ({ users, currentUser }) => {
  if (!users || users.length === 0) {
    return null;
  }

  return (
    <div className="users-list">
      <h4>Utilisateurs connectés</h4>
      <div className="users-container">
        {users.map((user, index) => (
          <div
            key={user.userId || index}
            className={`user-item ${user.username === currentUser ? 'current' : ''}`}
          >
            <FiUser className="user-icon" />
            <span className="user-name">
              {user.username}
              {user.username === currentUser && ' (vous)'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UsersList;
