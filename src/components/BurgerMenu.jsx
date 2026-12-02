import { useEffect } from 'react';
import CachedAvatar from './CachedAvatar.jsx';

export default function BurgerMenu({
  open, onClose, user, chats, activeChatId, onSelectChat, onLogout, onDeleteAccount, onOpenProfile, mediaBase
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const displayName = user?.first_name || user?.username || 'Профиль';
  const firstLetter = displayName ? displayName.charAt(0).toUpperCase() : '?';

  return (
    <>
      <div className={`menu-overlay ${open ? 'is-open' : ''}`} onClick={onClose} />
      <aside className={`menu ${open ? 'is-open' : ''}`}>
        
        <div className="menu-profile" onClick={onOpenProfile} style={{ cursor: 'pointer' }} title="Редактировать профиль">
          <CachedAvatar 
            src={user?.avatar_url ? `${mediaBase}${user.avatar_url}` : null} 
            fallbackChar={firstLetter}
            className="menu-avatar"
            style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', background: 'var(--accent)', fontSize: '1.25rem', fontWeight: 600 }}
          />
          <div className="menu-profile-info">
            <div className="menu-nickname">{displayName}</div>
            <div className="menu-status">В сети</div>
          </div>
        </div>

        <div className="menu-section-title">Чаты</div>
        <ul className="menu-chats">
          {(chats || []).map((chat) => {
            const chatName = chat.title || 'Без названия';
            const chatLetter = chatName.charAt(0).toUpperCase();
            return (
              <li key={chat.id}>
                <button
                  type="button"
                  className={`menu-chat ${chat.id === activeChatId ? 'is-active' : ''}`}
                  onClick={() => onSelectChat(chat.id)}
                >
                  <span className="menu-chat-avatar">{chatLetter}</span>
                  <span className="menu-chat-name">{chatName}</span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="menu-footer">
          <button type="button" className="menu-logout" onClick={onLogout}>
            Выйти
          </button>
          <button 
            type="button" 
            className="menu-logout" 
            onClick={onDeleteAccount}
            style={{ marginTop: '10px', color: 'var(--danger)', borderColor: 'var(--danger)' }}
          >
            Удалить аккаунт
          </button>
        </div>
      </aside>
    </>
  );
}