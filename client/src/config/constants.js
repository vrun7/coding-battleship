export const API_URL = import.meta.env.VITE_API_URL;
export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL;
export const APP_NAME = import.meta.env.VITE_APP_NAME || 'CodeClash Arena';
export const APP_VERSION = import.meta.env.VITE_APP_VERSION || '1.0.0';
export const ENVIRONMENT = import.meta.env.VITE_ENV || 'development';

export const FEATURES = {
  chat: import.meta.env.VITE_ENABLE_CHAT === 'true',
  leaderboard: import.meta.env.VITE_ENABLE_LEADERBOARD === 'true',
  history: import.meta.env.VITE_ENABLE_HISTORY === 'true'
};

export const DEFAULTS = {
  theme: import.meta.env.VITE_DEFAULT_THEME || 'dark',
  battleDuration: parseInt(import.meta.env.VITE_BATTLE_DURATION) || 600000,
  editorTheme: import.meta.env.VITE_CODE_EDITOR_THEME || 'vs-dark'
};