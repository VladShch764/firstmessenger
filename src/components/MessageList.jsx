import { useEffect, useRef } from 'react';

function formatTime(ts) {
  if (!ts) return '';
  const d = new Date(ts);
  // Если сервер отдает время в UTC, браузер сам конвертирует в локальное
  return d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
}

export default function MessageList({ messages, currentUserId, chatMembers, mediaBase }) {
  const historyRef = useRef(null);

  useEffect(() => {
    const el = historyRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  return (
    <div className="history" ref={historyRef}>
      {(messages || []).map((msg) => {
        const senderId = msg.sender_id || msg.user?.id;
        const isOwn = String(senderId) === String(currentUserId);

        // 1. Ищем отправителя в словаре участников
        const sender = chatMembers?.[senderId];
        // 2. Если нашли — берем имя, если нет — "Пользователь" или "Вы"
        const authorName = sender 
          ? (sender.first_name || sender.username)
          : (msg.user?.first_name || msg.user?.username || (isOwn ? 'Вы' : 'Пользователь'));

        const attachment = msg.attachment;
        
        const isImage = attachment && (
          attachment.type === 'image' || 
          attachment.mime_type?.startsWith('image/') || 
          attachment.file_name?.match(/\.(jpeg|jpg|gif|png|webp)$/i) ||
          attachment.url?.match(/\.(jpeg|jpg|gif|png|webp)$/i)
        );

        // Формируем полный URL к файлу
        const fileUrl = attachment?.url 
          ? (attachment.url.startsWith('http') ? attachment.url : `${mediaBase}${attachment.url}`)
          : '';

        return (
          <div key={msg.id} className={`historymsg ${isOwn ? 'is-own' : 'is-other'}`}>
            <div className="msg-header">
              <span className={`msg-author ${isOwn ? 'is-own' : ''}`}>
                {authorName}
              </span>
              <span className="msg-time">{formatTime(msg.created_at)}</span>
            </div>

            {attachment && (
              <div className="msg-file">
                {isImage ? (
                  <img 
                    src={fileUrl} 
                    alt="Изображение" 
                    className="msg-file-img" 
                    onClick={() => window.open(fileUrl, '_blank')} 
                    style={{ cursor: 'pointer' }} 
                  />
                ) : (
                  <a href={fileUrl} target="_blank" rel="noreferrer" className="msg-file-link">
                     <span className="msg-file-name">{attachment.file_name || 'Скачать файл'}</span>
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