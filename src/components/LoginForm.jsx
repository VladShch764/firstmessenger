import { useState } from 'react';

export default function LoginForm({ onLogin }) {
  const [nickname, setNickname] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!nickname.trim()) return;
    onLogin(nickname);
  };

  return (
    <form className="login-form" onSubmit={handleSubmit}>
      <h2 className="login-title">Вход</h2>
      <p className="login-subtitle">Введите ник, чтобы начать общение</p>

      <input
        type="text"
        className="login-input"
        placeholder="Ваш ник"
        value={nickname}
        onChange={(e) => setNickname(e.target.value)}
        maxLength={24}
        autoFocus
      />

      <button
        type="submit"
        className="login-btn"
        disabled={!nickname.trim()}
      >
        Войти
      </button>
    </form>
  );
}