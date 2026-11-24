import { useEffect } from 'react';

export default function BurgerMenu({
  open,
  onClose,
  user,
  chats,
  activeChatId,
  onSelectChat,
  onLogout,
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <>
      <div
        className={`menu-overlay ${open ? 'is-open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className={`menu ${open ? 'is-open' : ''}`} aria-hidden={!open}>
        <div className="menu-profile">
          <div className="menu-avatar">
            {user.nickname.charAt(0).toUpperCase()}
          </div>
          <div className="menu-profile-info">
            <div className="menu-nickname">{user.nickname}</div>
            <div className="menu-status">В сети</div>
          </div>
        </div>

        <div className="menu-section-title">Чаты</div>
        <ul className="menu-chats">
          {chats.map((chat) => (
            <li key={chat.id}>
              <button
                type="button"
                className={`menu-chat ${chat.id === activeChatId ? 'is-active' : ''}`}
                onClick={() => onSelectChat(chat.id)}
              >
                <span className="menu-chat-avatar">
                  {chat.name.charAt(0).toUpperCase()}
                </span>
                <span className="menu-chat-name">{chat.name}</span>
              </button>
            </li>
          ))}
        </ul>

        <div className="menu-footer">
          <button type="button" className="menu-logout" onClick={onLogout}>
            Выйти
          </button>
        </div>
      </aside>
    </>
  );
}