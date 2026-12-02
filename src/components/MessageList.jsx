import { useEffect, useRef, useState } from 'react';
import { cacheImage } from '../utils/cache.js';

function formatTime(ts) {
  if (!ts) return '';
  return new Date(ts).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
}

function CachedImage({ src, onClick }) {
  const [displaySrc, setDisplaySrc] = useState(src);
  
  useEffect(() => {
    let mounted = true;
    cacheImage(src).then(cached => {
      if (mounted && cached) setDisplaySrc(cached);
    });
    return () => { mounted = false; };
  }, [src]);

  return (
    <img 
      src={displaySrc} 
      alt="Изображение" 
      className="msg-file-img" 
      onClick={onClick} 
      loading="lazy"
      style={{ cursor: 'pointer' }} 
    />
  );
}

export default function MessageList({ messages, currentUserId, chatMembers, mediaBase, loadMore, hasMore, loadingMore }) {
  const historyRef = useRef(null);
  const topSentinelRef = useRef(null);

  useEffect(() => {
    const el = historyRef.current;
    if (el && messages.length > 0) {
      const isNearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 150;
      if (isNearBottom) el.scrollTop = el.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (!topSentinelRef.current) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && hasMore && !loadingMore) {
        loadMore();
      }
    }, { root: historyRef.current, threshold: 0.1 });
    
    observer.observe(topSentinelRef.current);
    return () => observer.disconnect();
  }, [hasMore, loadingMore, loadMore]);

  return (
    <div className="history" ref={historyRef}>
      <div ref={topSentinelRef} style={{ height: '20px' }} />
      {loadingMore && <div style={{ textAlign: 'center', padding: '10px', fontSize: '0.8rem', color: '#666' }}>Загрузка...</div>}
      
      {(messages || []).map((msg) => {
        const senderId = msg.sender_id;
        const isOwn = String(senderId) === String(currentUserId);
        const sender = chatMembers?.[senderId];
        const authorName = sender ? (sender.first_name || sender.username) : (isOwn ? 'Вы' : 'Пользователь');

        const attachment = msg.attachment;
        const isImage = attachment && attachment.mime_type?.startsWith('image/');
        const fileUrl = attachment?.url 
          ? (attachment.url.startsWith('http') ? attachment.url : `${mediaBase}${attachment.url}`)
          : '';

        return (
          <div key={msg.id} className={`historymsg ${isOwn ? 'is-own' : 'is-other'}`}>
            <div className="msg-header">
              <span className={`msg-author ${isOwn ? 'is-own' : ''}`}>{authorName}</span>
              <span className="msg-time">{formatTime(msg.created_at)}</span>
            </div>

            {attachment && (
              <div className="msg-file">
                {isImage ? (
                  <CachedImage src={fileUrl} onClick={() => window.open(fileUrl, '_blank')} />
                ) : (
                  <a href={fileUrl} target="_blank" rel="noreferrer" className="msg-file-link">
                     <span className="msg-file-name">Скачать файл</span>
                  </a>
                )}
              </div>
            )}
            {msg.text && <div className="msg-text">{msg.text}</div>}
          </div>
        );
      })}
    </div>
  );
}