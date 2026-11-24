export const USER_KEY = 'messenger:user';
export const MESSAGES_KEY = 'messenger:messages';
export const CHATS_KEY = 'messenger:chats';
export const MAX_MESSAGES = 100;
export const MAX_FILE_SIZE = 1024 * 1024;

export function safeGet(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function safeSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn('Не удалось сохранить в localStorage:', e);
  }
}

export function safeRemove(key) {
  try {
    localStorage.removeItem(key);
  } catch (e) {
    console.warn('Не удалось удалить из localStorage:', e);
  }
}