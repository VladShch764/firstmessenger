import { useRef, useState } from 'react';

function SendIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none"
         stroke="currentColor" strokeWidth="2" strokeLinecap="round"
         strokeLinejoin="round" aria-hidden="true">
      <path d="M12 19V5M5 12l7-7 7 7" />
    </svg>
  );
}

function AttachIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none"
         stroke="currentColor" strokeWidth="2" strokeLinecap="round"
         strokeLinejoin="round" aria-hidden="true">
      <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
    </svg>
  );
}

export default function MessageInput({ onSend }) {
  const [value, setValue] = useState('');
  const [file, setFile] = useState(null);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

  const canSend = value.trim().length > 0 || !!file;

  const resetFile = () => {
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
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
            <img src={URL.createObjectURL(file)} alt={file.name} className="file-preview-img" />
          ) : (
            <div className="file-preview-doc">
              <span className="file-preview-name">{file.name}</span>
            </div>
          )}
          <button type="button" className="file-preview-remove" onClick={resetFile}>
            ×
          </button>
        </div>
      )}

      <div className="form-input">
        <button type="button" className="attach-btn" onClick={() => fileInputRef.current?.click()}>
          <AttachIcon />
        </button>
        <input
          ref={fileInputRef}
          type="file"
          className="file-input-hidden"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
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
        <button type="submit" className="send-btn" disabled={!canSend}>
          <SendIcon />
        </button>
      </div>
    </form>
  );
}