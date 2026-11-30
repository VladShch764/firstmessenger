import {
  getAccessToken,
  getRefreshToken,
  setTokens,
  clearTokens,
} from './auth.js';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

// Чтобы не запускать несколько refresh одновременно
let refreshPromise = null;

async function refreshAccessToken() {
  const refresh_token = getRefreshToken();
  if (!refresh_token) throw new Error('No refresh token');

  const res = await fetch(`${API_BASE}/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh_token }),
  });

  if (!res.ok) {
    clearTokens();
    throw new Error('Refresh failed');
  }

  const data = await res.json();
  setTokens(data.access_token, data.refresh_token);
  return data.access_token;
}

export async function apiFetch(path, options = {}) {
  const url = path.startsWith('http') ? path : `${API_BASE}${path}`;
  const headers = { ...(options.headers || {}) };

  const token = getAccessToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  let res = await fetch(url, { ...options, headers });

  if (res.status === 401) {
    // Пробуем обновить токен один раз
    try {
      if (!refreshPromise) refreshPromise = refreshAccessToken();
      const newToken = await refreshPromise;
      refreshPromise = null;

      headers['Authorization'] = `Bearer ${newToken}`;
      res = await fetch(url, { ...options, headers });
    } catch (e) {
      refreshPromise = null;
      clearTokens();
      // Пробрасываем наверх — App разлогинит пользователя
      throw new Error('Unauthorized');
    }
  }

  return res;
}

// ---------- Auth ----------

export async function login(username, password) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Неверный логин или пароль');
  }
  const data = await res.json();
  setTokens(data.access_token, data.refresh_token);
  return data.user;
}

export async function register({ username, password, firstName, avatar }) {
  const form = new FormData();
  form.append('username', username);
  form.append('password', password);
  if (firstName) form.append('first_name', firstName);
  if (avatar) form.append('avatar', avatar);

  const res = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    body: form,
  });
  
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    console.error('Register error:', err);
    throw new Error(err.detail || 'Ошибка регистрации');
  }
  const data = await res.json();
  setTokens(data.access_token, data.refresh_token);
  return data.user;
}

export async function logout() {
  const refresh_token = getRefreshToken();
  try {
    await apiFetch('/auth/logout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token }),
    });
  } catch {
    // игнорируем
  }
  clearTokens();
}

export async function getMe() {
  const res = await apiFetch('/users/me');
  if (!res.ok) throw new Error('Не удалось загрузить профиль');
  return res.json();
}

// ---------- Chats ----------

export async function getChats() {
  const res = await apiFetch('/chats');
  if (!res.ok) throw new Error('Не удалось загрузить чаты');
  return res.json();
}

export async function getMessages(chatId) {
  const res = await apiFetch(`/chats/${chatId}/messages`);
  if (!res.ok) throw new Error('Не удалось загрузить сообщения');
  return res.json();
}

export async function sendTextMessage(chatId, text) {
  const res = await apiFetch(`/chats/${chatId}/messages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });
  if (!res.ok) throw new Error('Не удалось отправить сообщение');
  return res.json();
}

export async function sendMediaMessage(chatId, file, text = '') {
  const form = new FormData();
  const type = file.type.startsWith('image/')
    ? 'image'
    : file.type.startsWith('video/')
    ? 'video'
    : file.type.startsWith('audio/')
    ? 'voice'
    : 'file';
  form.append('type', type);
  form.append('text', text);
  form.append('file', file);

  const res = await apiFetch(`/chats/${chatId}/messages/media`, {
    method: 'POST',
    body: form,
  });
  if (!res.ok) throw new Error('Не удалось отправить файл');
  return res.json();
}

export async function markChatRead(chatId) {
  await apiFetch(`/chats/${chatId}/read`, { method: 'POST' });
}

export async function searchUsers(q) {
  const res = await apiFetch(`/users/search?q=${encodeURIComponent(q)}`);
  if (!res.ok) return [];
  return res.json();
}

// ---------- Realtime ----------

export async function getRealtimeToken() {
  const res = await apiFetch('/realtime/token');
  if (!res.ok) throw new Error('Не удалось получить realtime-токен');
  return res.json(); // { token, channel, expires_in }
}

export async function deleteMe() {
  const res = await apiFetch('/users/me', {
    method: 'DELETE',
  });
  
  // Сервер может вернуть 204 (No Content) при успехе
  if (!res.ok && res.status !== 204) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Не удалось удалить аккаунт');
  }
}

export async function clearChatMessages(chatId) {
  // Пытаемся очистить сообщения. 
  // Если сервер не поддерживает этот эндпоинт, он вернет ошибку.
  const res = await apiFetch(`/chats/${chatId}/messages`, {
    method: 'DELETE',
  });
  
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Сервер не поддерживает очистку сообщений');
  }
}

// Обновление имени
export async function updateProfile(data) {
  const res = await apiFetch('/users/me', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Не удалось обновить профиль');
  return res.json();
}

// Обновление аватара
export async function updateAvatar(file) {
  const form = new FormData();
  form.append('file', file);

  const res = await apiFetch('/users/me/avatar', {
    method: 'POST',
    body: form,
  });
  if (!res.ok) throw new Error('Не удалось обновить аватар');
  return res.json();
}

// Смена пароля
export async function changePassword(old_password, new_password) {
  const res = await apiFetch('/auth/change-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ old_password, new_password }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail || 'Ошибка смены пароля (возможно, неверный старый пароль или слабый новый)');
  }
}

// Получение списка участников чата (для имен отправителей)
export async function getChatMembers(chatId) {
  const res = await apiFetch(`/chats/${chatId}/members`);
  if (!res.ok) return [];
  return res.json();
}