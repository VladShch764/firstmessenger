import { useState } from 'react';
import { login, register } from '../utils/api.js';

export default function LoginForm({ onSuccess }) {
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [avatar, setAvatar] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) return;
    setError('');
    setLoading(true);
    try {
      const user =
        mode === 'login'
          ? await login(username.trim(), password)
          : await register({
              username: username.trim(),
              password,
              firstName: firstName.trim() || undefined,
              avatar,
            });
      onSuccess(user);
    } catch (err) {
      setError(err.message || 'Ошибка');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="login-form" onSubmit={handleSubmit}>
      <h2 className="login-title">
        {mode === 'login' ? 'Вход' : 'Регистрация'}
      </h2>
      <p className="login-subtitle">
        {mode === 'login'
          ? 'Введите логин и пароль'
          : 'Создайте аккаунт'}
      </p>

      <input
        type="text"
        className="login-input"
        placeholder="Логин"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        maxLength={32}
        autoFocus
      />
      <input
        type="password"
        className="login-input"
        placeholder="Пароль"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      {mode === 'register' && (
        <>
          <input
            type="text"
            className="login-input"
            placeholder="Имя (необязательно)"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
          />
          <input
            type="file"
            accept="image/*"
            className="login-input"
            onChange={(e) => setAvatar(e.target.files?.[0] || null)}
          />
        </>
      )}

      {error && <div className="file-error">{error}</div>}

      <button
        type="submit"
        className="login-btn"
        disabled={loading || !username.trim() || !password.trim()}
      >
        {loading ? '...' : mode === 'login' ? 'Войти' : 'Зарегистрироваться'}
      </button>

      <button
        type="button"
        className="clear-btn"
        onClick={() => {
          setMode(mode === 'login' ? 'register' : 'login');
          setError('');
        }}
      >
        {mode === 'login' ? 'Нет аккаунта? Регистрация' : 'Уже есть аккаунт? Вход'}
      </button>
    </form>
  );
}