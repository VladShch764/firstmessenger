import { useRef, useState } from 'react';
import { readFileAsDataURL, formatFileSize, isImage } from '../utils/files.js';

function SendIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none"
         stroke="currentColor" strokeWidth="2"
         strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 19V5M5 12l7-7 7 7" />
    </svg>
  );
}

function AttachIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none"
         stroke="currentColor" strokeWidth="2"
         strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none"
         stroke="currentColor" strokeWidth="2"
         strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 6L6 18M6 6l12 12" />
    </svg>
  );
}

export default function MessageInput({ onSend }) {
  const [value, setValue] = useState('');
  const [file, setFile] = useState(null); // { name, type, size, dataUrl }
  const [error, setError] = useState('');
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

  const canSend = value.trim().length > 0 || !!file;

  const resetFile = () => {
    setFile(null);
    setError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handlePickFile = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    const picked = e.target.files?.[0];
    if (!picked) return;

    setError('');

    try {
      const dataUrl = await readFileAsDataURL(picked);
      setFile({
        name: picked.name,
        type: picked.type,
        size: picked.size,
        dataUrl,
      });
    } catch {
      setError('Не удалось прочитать файл');
    }
  };

  const submit = () => {
    if (!canSend) return;
    onSend({ text: value, file });
    setValue('');
    resetFile();
    textareaRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (e.key !== 'Enter') return;
    if (e.shiftKey || e.ctrlKey) return;
    e.preventDefault();
    submit();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    submit();
  };

  return (
    <form className="form-input-wrap" onSubmit={handleSubmit}>
      {file && (
        <div className="file-preview">
          {file.type.startsWith('image/') ? (
            <img src={file.dataUrl} alt={file.name} className="file-preview-img" />
          ) : (
            <div className="file-preview-doc">
              <span className="file-preview-name">{file.name}</span>
              <span className="file-preview-size">{formatFileSize(file.size)}</span>
            </div>
          )}
          <button
            type="button"
            className="file-preview-remove"
            onClick={resetFile}
            aria-label="Убрать файл"
            title="Убрать файл"
          >
            <CloseIcon />
          </button>
        </div>
      )}

      {error && <div className="file-error">{error}</div>}

      <div className="form-input">
        <button
          type="button"
          className="attach-btn"
          onClick={handlePickFile}
          aria-label="Прикрепить файл"
          title="Прикрепить файл"
        >
          <AttachIcon />
        </button>

        <input
          ref={fileInputRef}
          type="file"
          className="file-input-hidden"
          onChange={handleFileChange}
          tabIndex={-1}
        />

        <textarea
          ref={textareaRef}
          className="texteria"
          rows={1}
          placeholder="Введите сообщение..."
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
        />

        <button
          type="submit"
          className="send-btn"
          disabled={!canSend}
          aria-label="Отправить сообщение"
          title="Отправить"
        >
          <SendIcon />
        </button>
      </div>
    </form>
  );
}