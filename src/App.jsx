import { useEffect, useMemo, useState } from 'react';
import LoginForm from './components/LoginForm.jsx';
import BurgerMenu from './components/BurgerMenu.jsx';
import MessageList from './components/MessageList.jsx';
import MessageInput from './components/MessageInput.jsx';
import ProfileModal from './components/ProfileModal.jsx';
import {
  getMe,
  getChats,
  getMessages,
  sendTextMessage,
  sendMediaMessage,
  markChatRead,
  logout as apiLogout,
  deleteMe,
} from './utils/api.js';
import { connectRealtime, disconnectRealtime } from './utils/realtime.js';

const MEDIA_BASE = import.meta.env.VITE_API_URL 
  ? import.meta.env.VITE_API_URL.replace('/api', '') 
  : 'http://localhost:8080';

export default function App() {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true);
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const me = await getMe();
        setUser(me);
      } catch {
        setUser(null);
      } finally {
        setBooting(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (!user) return;

    let cancelled = false;
    (async () => {
      try {
        const list = await getChats();
        if (cancelled) return;
        setChats(Array.isArray(list) ? list : list.items || []);
        if (list.length > 0) setActiveChatId(list[0].id);
      } catch (e) {
        console.error(e);
      }
    })();

    connectRealtime((type, data) => {
      if (type === 'message.new' && data.chat_id === activeChatId) {
        setMessages((prev) => [...prev, data]);
      } else if (type === 'chat.created' || type === 'chat.updated') {
        getChats().then((l) => setChats(Array.isArray(l) ? l : l.items || []));
      }
    }).catch((e) => console.error('realtime:', e));

    return () => {
      cancelled = true;
      disconnectRealtime();
    };
  }, [user]);

  useEffect(() => {
    if (!activeChatId) return;
    (async () => {
      try {
        const list = await getMessages(activeChatId);
        const msgs = Array.isArray(list) ? list : list.items || [];
        setMessages(msgs);
        
        if (msgs.length > 0) {
          const lastMsgId = msgs[msgs.length - 1].id;
          await markChatRead(activeChatId, lastMsgId);
        }
      } catch (e) {
        console.error(e);
      }
    })();
  }, [activeChatId]);

  const activeChat = useMemo(
    () => chats.find((c) => c.id === activeChatId),
    [chats, activeChatId]
  );

  const chatMembers = useMemo(() => {
    const map = {};
    if (activeChat?.members) {
      activeChat.members.forEach(m => { map[m.id] = m; });
    }
    return map;
  }, [activeChat]);

  const handleLoginSuccess = (me) => setUser(me);

  const handleLogout = async () => {
    if (!window.confirm('Выйти из аккаунта?')) return;
    await apiLogout();
    disconnectRealtime();
    setUser(null);
    setChats([]);
    setMessages([]);
    setActiveChatId(null);
    setMenuOpen(false);
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm('Вы уверены, что хотите удалить аккаунт? Это действие необратимо.')) return;
    try {
      await deleteMe();
      await apiLogout();
      disconnectRealtime();
      setUser(null);
      setChats([]);
      setMessages([]);
      setActiveChatId(null);
      setMenuOpen(false);
    } catch (error) {
      alert(error.message);
    }
  };

  const addMessage = async ({ text, file }) => {
    if (!activeChatId) return;
    try {
      if (file) {
        await sendMediaMessage(activeChatId, file, text?.trim() || '');
      } else if (text?.trim()) {
        await sendTextMessage(activeChatId, text.trim());
      }
      const list = await getMessages(activeChatId);
      setMessages(Array.isArray(list) ? list : list.items || []);
    } catch (e) {
      console.error(e);
      alert(e.message);
    }
  };

  if (booting) return <div style={{ padding: 24 }}>Загрузка...</div>;

  if (!user) {
    return (
      <>
        <header className="pages-header">
          <h1>Новый мессенджер</h1>
        </header>
        <main className="login-page">
          <LoginForm onSuccess={handleLoginSuccess} />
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
        >
          <span /><span /><span />
        </button>
        <h1>Новый мессенджер</h1>
      </header>

      <BurgerMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        user={user}
        chats={chats}
        activeChatId={activeChatId}
        onSelectChat={(id) => { setActiveChatId(id); setMenuOpen(false); }}
        onLogout={handleLogout}
        onDeleteAccount={handleDeleteAccount}
        onOpenProfile={() => { setIsProfileOpen(true); setMenuOpen(false); }}
        mediaBase={MEDIA_BASE}
      />

      <main className="form">
        <div className="message">
          <span>{activeChat?.title || 'Выберите чат'}</span>
        </div>

        <MessageList 
          messages={messages} 
          currentUserId={user.id} 
          chatMembers={chatMembers}
          mediaBase={MEDIA_BASE}
        />
        
        <MessageInput onSend={addMessage} />
      </main>

      {isProfileOpen && (
        <ProfileModal 
          user={user} 
          mediaBase={MEDIA_BASE}
          onClose={() => setIsProfileOpen(false)} 
          onUpdate={(updatedUser) => setUser(updatedUser)} 
        />
      )}
    </>
  );
}