import { useState } from 'react';
import { updateProfile, updateAvatar, changePassword } from '../utils/api.js';
import CachedAvatar from './CachedAvatar.jsx';

export default function ProfileModal({ user, onClose, onUpdate, mediaBase }) {
  const [firstName, setFirstName] = useState(user.first_name || '');
  const [avatarFile, setAvatarFile] = useState(null);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      let updatedUser = { ...user };

      if (avatarFile) {
        const res = await updateAvatar(avatarFile);
        updatedUser = { ...updatedUser, ...res };
      }

      if (firstName !== user.first_name) {
        const res = await updateProfile({ first_name: firstName });
        updatedUser = { ...updatedUser, ...res };
      }

      if (oldPassword || newPassword) {
        if (!oldPassword || !newPassword) {
          throw new Error('Для смены пароля заполните оба поля');
        }
        await changePassword(oldPassword, newPassword);
        setOldPassword('');
        setNewPassword('');
      }

      onUpdate(updatedUser);
      setSuccess('Профиль успешно обновлен!');
      
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h2 className="modal-title">Настройки профиля</h2>
        
        <form onSubmit={handleSave} className="profile-form">
          
          <div className="profile-avatar-edit">
            <div style={{ width: '80px', height: '80px', borderRadius: '50%', overflow: 'hidden' }}>
              <CachedAvatar 
                src={user.avatar_url ? `${mediaBase}${user.avatar_url}` : null} 
                fallbackChar={(firstName || user.username).charAt(0).toUpperCase()}
                className="profile-avatar-img"
                style={{ width: '100%', height: '100%', objectFit: 'cover', fontSize: '2rem' }}
              />
            </div>
            <input 
              type="file" 
              accept="image/*" 
              onChange={(e) => setAvatarFile(e.target.files[0])} 
            />
          </div>

          <label>
            Имя
            <input 
              type="text" 
              className="login-input" 
              value={firstName} 
              onChange={(e) => setFirstName(e.target.value)} 
              placeholder="Ваше имя"
            />
          </label>

          <hr className="modal-divider" />

          <h3 className="modal-subtitle">Смена пароля</h3>
          <label>
            Старый пароль
            <input 
              type="password" 
              className="login-input" 
              value={oldPassword} 
              onChange={(e) => setOldPassword(e.target.value)} 
            />
          </label>
          <label>
            Новый пароль
            <input 
              type="password" 
              className="login-input" 
              value={newPassword} 
              onChange={(e) => setNewPassword(e.target.value)} 
            />
          </label>

          {error && <div className="file-error">{error}</div>}
          {success && <div style={{ color: 'green', fontSize: '0.85rem' }}>{success}</div>}

          <div className="modal-actions">
            <button type="button" className="clear-btn" onClick={onClose}>Отмена</button>
            <button type="submit" className="login-btn" disabled={loading}>
              {loading ? 'Сохранение...' : 'Сохранить'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}