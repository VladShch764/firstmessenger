import { useEffect, useRef } from 'react';
import { formatFileSize, isImageType } from '../utils/files.js';

function formatTime(ts) {
  const d = new Date(ts);
  return d.toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function MessageList({ messages, currentUser }) {
  const historyRef = useRef(null);

  useEffect(() => {
    const el = historyRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  return (
    <div className="history" ref={historyRef}>
      {messages.map((msg) => {
        const isOwn = msg.author === currentUser;
        return (
          <div
            key={msg.id}
            className={`historymsg ${isOwn ? 'is-own' : 'is-other'}`}
          >
            <div className="msg-header">
              <span className={`msg-author ${isOwn ? 'is-own' : ''}`}>
                {msg.author}
              </span>
              <span className="msg-time">{formatTime(msg.createdAt)}</span>
            </div>

            {msg.file && (
              <div className="msg-file">
                {isImageType(msg.file.type) ? (
                  <img
                    src={msg.file.dataUrl}
                    alt={msg.file.name}
                    className="msg-file-img"
                  />
                ) : (
                  <a
                    href={msg.file.dataUrl}
                    download={msg.file.name}
                    className="msg-file-link"
                  >
                    <span className="msg-file-name">{msg.file.name}</span>
                    <span className="msg-file-size">
                      {formatFileSize(msg.file.size)}
                    </span>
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