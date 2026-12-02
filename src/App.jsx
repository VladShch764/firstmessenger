import { useEffect, useMemo, useState, lazy, Suspense } from 'react';
import useSWR, { mutate } from 'swr';
import LoginForm from './components/LoginForm.jsx';
import BurgerMenu from './components/BurgerMenu.jsx';
import MessageList from './components/MessageList.jsx';
import MessageInput from './components/MessageInput.jsx';
import {
  getMe, getMessages, sendTextMessage, sendMediaMessage,
  markChatRead, logout as apiLogout, deleteMe, apiFetch
} from './utils/api.js';
import { connectRealtime, disconnectRealtime } from './utils/realtime.js';

const ProfileModal = lazy(() => import('./components/ProfileModal.jsx'));

const MEDIA_BASE = import.meta.env.VITE_API_URL 
  ? import.meta.env.VITE_API_URL.replace('/api', '') 
  : 'http://localhost:8080';

const fetcher = (url) => apiFetch(url).then(res => res.json());

export default function App() {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true);
  const [activeChatId, setActiveChatId] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  
  const [messages, setMessages] = useState([]);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const { data: chats } = useSWR(user ? '/chats' : null, fetcher, {
    revalidateOnFocus: false,
    dedupingInterval: 10000
  });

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
    if (chats && chats.length > 0 && !activeChatId) {
      setActiveChatId(chats[0].id);
    }
  }, [chats, activeChatId]);

  useEffect(() => {
    if (!user) return;
    connectRealtime((type, data) => {
      if (type === 'message.new' && data.chat_id === activeChatId) {
        setMessages((prev) => [...prev, data]);
      } else if (type === 'chat.created' || type === 'chat.updated') {
        mutate('/chats'); 
      }
    }).catch((e) => console.error('realtime:', e));
    return () => disconnectRealtime();
  }, [user, activeChatId]);

  useEffect(() => {
    if (!activeChatId) return;
    setMessages([]);
    setHasMore(true);
    (async () => {
      try {
        const msgs = await getMessages(activeChatId, null, 30);
        setMessages(msgs);
        setHasMore(msgs.length === 30);
        
        if (msgs.length > 0) {
          await markChatRead(activeChatId, msgs[msgs.length - 1].id);
        }
      } catch (e) {
        console.error(e);
      }
    })();
  }, [activeChatId]);

  const loadMore = async () => {
    if (!activeChatId || loadingMore || !hasMore || messages.length === 0) return;
    setLoadingMore(true);
    try {
      const oldestId = messages[0].id;
      const olderMsgs = await getMessages(activeChatId, oldestId, 30);
      if (olderMsgs.length === 0) {
        setHasMore(false);
      } else {
        setMessages(prev => [...olderMsgs, ...prev]);
        setHasMore(olderMsgs.length === 30);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingMore(false);
    }
  };

  const activeChat = useMemo(
    () => chats?.find((c) => c.id === activeChatId),
    [chats, activeChatId]
  );

  const chatMembers = useMemo(() => {
    const map = {};
    if (activeChat?.members) activeChat.members.forEach(m => { map[m.id] = m; });
    return map;
  }, [activeChat]);

  const handleLogout = async () => {
    if (!window.confirm('Выйти из аккаунта?')) return;
    await apiLogout();
    disconnectRealtime();
    setUser(null);
    setMessages([]);
    setActiveChatId(null);
    setMenuOpen(false);
    mutate('/chats', null, false);
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm('Удалить аккаунт?')) return;
    try {
      await deleteMe();
      await apiLogout();
      disconnectRealtime();
      setUser(null);
      setMessages([]);
      setMenuOpen(false);
      mutate('/chats', null, false);
    } catch (error) {
      alert(error.message);
    }
  };

  const addMessage = async ({ text, file }) => {
    if (!activeChatId) return;
    try {
      if (file) await sendMediaMessage(activeChatId, file, text?.trim() || '');
      else if (text?.trim()) await sendTextMessage(activeChatId, text.trim());
      
      const msgs = await getMessages(activeChatId, null, 30);
      setMessages(msgs); 
      mutate('/chats'); 
    } catch (e) {
      alert(e.message);
    }
  };

  if (booting) return <div style={{ padding: 24 }}>Загрузка...</div>;

  if (!user) {
    return (
      <>
        <header className="pages-header"><h1>Новый мессенджер</h1></header>
        <main className="login-page"><LoginForm onSuccess={setUser} /></main>
      </>
    );
  }

  return (
    <>
      <header className="pages-header">
        <button type="button" className="burger-btn" onClick={() => setMenuOpen(true)}>
          <span /><span /><span />
        </button>
        <h1>Новый мессенджер</h1>
      </header>

      <BurgerMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        user={user}
        chats={chats || []}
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
          loadMore={loadMore}
          hasMore={hasMore}
          loadingMore={loadingMore}
        />
        
        <MessageInput onSend={addMessage} />
      </main>

      <Suspense fallback={<div className="modal-overlay" style={{color: 'white'}}>Загрузка профиля...</div>}>
        {isProfileOpen && (
          <ProfileModal 
            user={user} 
            mediaBase={MEDIA_BASE}
            onClose={() => setIsProfileOpen(false)} 
            onUpdate={(updatedUser) => setUser(updatedUser)} 
          />
        )}
      </Suspense>
    </>
  );
}