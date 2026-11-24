import { useEffect, useMemo, useState } from 'react';
import LoginForm from './components/LoginForm.jsx';
import BurgerMenu from './components/BurgerMenu.jsx';
import MessageList from './components/MessageList.jsx';
import MessageInput from './components/MessageInput.jsx';
import {
  USER_KEY,
  MESSAGES_KEY,
  CHATS_KEY,
  MAX_MESSAGES,
  MAX_FILE_SIZE,
  safeGet,
  safeSet,
  safeRemove,
} from './utils/storage.js';

function loadUser() {
  return safeGet(USER_KEY, null);
}

function loadMessages() {
  return safeGet(MESSAGES_KEY, []);
}

function loadChats() {
  return safeGet(CHATS_KEY, [
    { id: 'general', name: 'Общий чат' },
    { id: 'random', name: 'Второй чат' },
  ]);
}

export default function App() {
  const [user, setUser] = useState(loadUser);
  const [messages, setMessages] = useState(loadMessages);
  const [chats] = useState(loadChats);
  const [activeChatId, setActiveChatId] = useState('general');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    safeSet(MESSAGES_KEY, messages.slice(-MAX_MESSAGES));
  }, [messages]);

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === MESSAGES_KEY) setMessages(loadMessages());
      if (e.key === USER_KEY) setUser(loadUser());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const chatMessages = useMemo(
    () => messages.filter((m) => m.chatId === activeChatId),
    [messages, activeChatId]
  );

  const handleLogin = (nickname) => {
    const trimmed = nickname.trim();
    if (!trimmed) return;
    const newUser = { nickname: trimmed, loginAt: Date.now() };
    setUser(newUser);
    safeSet(USER_KEY, newUser);
  };

  const handleLogout = () => {
    if (!window.confirm('Выйти из аккаунта?')) return;
    setUser(null);
    safeRemove(USER_KEY);
    setMenuOpen(false);
  };

  const addMessage = ({ text, file }) => {
    if (!user) return;

    const trimmed = text.trim();
    if (!trimmed && !file) return;

    if (file && file.size > MAX_FILE_SIZE) {
      window.alert(`Файл слишком большой. Максимум ${formatSize(MAX_FILE_SIZE)}.`);
      return;
    }

    const message = {
      id: crypto.randomUUID?.() ?? String(Date.now() + Math.random()),
      chatId: activeChatId,
      author: user.nickname,
      text: trimmed,
      createdAt: Date.now(),
      file: file
        ? {
            name: file.name,
            type: file.type,
            size: file.size,
            dataUrl: file.dataUrl,
          }
        : null,
    };

    setMessages((prev) => [...prev, message]);
  };

  const clearHistory = () => {
    if (!window.confirm('Удалить историю этого чата?')) return;
    setMessages((prev) => prev.filter((m) => m.chatId !== activeChatId));
  };

  const activeChat = chats.find((c) => c.id === activeChatId);

  if (!user) {
    return (
      <>
        <header className="pages-header">
          <h1>WhatisLove</h1>
        </header>
        <main className="login-page">
          <LoginForm onLogin={handleLogin} />
        </main>
      </>
    );
  }

  return (
    <>
      <header className="pages-header">
        <button
          type="button"
          className="burger-btn"
          onClick={() => setMenuOpen(true)}
          aria-label="Открыть меню"
          aria-expanded={menuOpen}
        >
          <span />
          <span />
          <span />
        </button>
        <h1>{activeChat?.name ?? 'Чат'}</h1>
      </header>

      <BurgerMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        user={user}
        chats={chats}
        activeChatId={activeChatId}
        onSelectChat={(id) => {
          setActiveChatId(id);
          setMenuOpen(false);
        }}
        onLogout={handleLogout}
      />

      <main className="form">
        <div className="message">
          <span>{activeChat?.name ?? 'История сообщений'}</span>
          {chatMessages.length > 0 && (
            <button type="button" className="clear-btn" onClick={clearHistory}>
              Очистить
            </button>
          )}
        </div>

        <MessageList messages={chatMessages} currentUser={user.nickname} />
        <MessageInput onSend={addMessage} />
      </main>
    </>
  );
}

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} Б`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} КБ`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} МБ`;
}