/**
 * API клиент для Blackmess
 * Все данные загружаются с сервера через nginx
 */
(function (global) {
  'use strict';

  const API = {
    /**
     * GET запрос к API
     * @param {string} endpoint - эндпоинт относительно API_BASE
     * @param {Object} params - query параметры
     * @returns {Promise<any>}
     */
    async get(endpoint, params = {}) {
      const token = typeof getToken === 'function' ? getToken() : null;
      const url = new URL(API_BASE + endpoint);
      
      Object.keys(params).forEach(key => {
        if (params[key] !== null && params[key] !== undefined) {
          url.searchParams.append(key, params[key]);
        }
      });

      const headers = {
        'Content-Type': 'application/json',
      };

      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(url.toString(), {
        method: 'GET',
        headers,
      });

      if (!response.ok) {
        if (response.status === 401) {
          // Токен истёк или невалиден
          if (typeof setToken === 'function') {
            setToken(null);
          }
          window.location.href = '/login.html';
          throw new Error('Unauthorized');
        }
        const error = await response.json().catch(() => ({ message: 'Request failed' }));
        throw new Error(error.message || `HTTP ${response.status}`);
      }

      return await response.json();
    },

    /**
     * POST запрос к API
     * @param {string} endpoint - эндпоинт относительно API_BASE
     * @param {Object} data - тело запроса
     * @returns {Promise<any>}
     */
    async post(endpoint, data = {}) {
      const token = typeof getToken === 'function' ? getToken() : null;
      
      const headers = {
        'Content-Type': 'application/json',
      };

      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(API_BASE + endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        if (response.status === 401) {
          if (typeof setToken === 'function') {
            setToken(null);
          }
          window.location.href = '/login.html';
          throw new Error('Unauthorized');
        }
        const error = await response.json().catch(() => ({ message: 'Request failed' }));
        throw new Error(error.message || `HTTP ${response.status}`);
      }

      return await response.json();
    },

    /**
     * PUT запрос к API
     * @param {string} endpoint - эндпоинт относительно API_BASE
     * @param {Object} data - тело запроса
     * @returns {Promise<any>}
     */
    async put(endpoint, data = {}) {
      const token = typeof getToken === 'function' ? getToken() : null;
      
      const headers = {
        'Content-Type': 'application/json',
      };

      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(API_BASE + endpoint, {
        method: 'PUT',
        headers,
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        if (response.status === 401) {
          if (typeof setToken === 'function') {
            setToken(null);
          }
          window.location.href = '/login.html';
          throw new Error('Unauthorized');
        }
        const error = await response.json().catch(() => ({ message: 'Request failed' }));
        throw new Error(error.message || `HTTP ${response.status}`);
      }

      return await response.json();
    },

    /**
     * DELETE запрос к API
     * @param {string} endpoint - эндпоинт относительно API_BASE
     * @returns {Promise<any>}
     */
    async delete(endpoint) {
      const token = typeof getToken === 'function' ? getToken() : null;
      
      const headers = {
        'Content-Type': 'application/json',
      };

      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(API_BASE + endpoint, {
        method: 'DELETE',
        headers,
      });

      if (!response.ok) {
        if (response.status === 401) {
          if (typeof setToken === 'function') {
            setToken(null);
          }
          window.location.href = '/login.html';
          throw new Error('Unauthorized');
        }
        const error = await response.json().catch(() => ({ message: 'Request failed' }));
        throw new Error(error.message || `HTTP ${response.status}`);
      }

      return await response.json();
    },

    /**
     * Загрузка файла
     * @param {string} endpoint - эндпоинт относительно API_BASE
     * @param {FormData} formData - FormData с файлом
     * @returns {Promise<any>}
     */
    async upload(endpoint, formData) {
      const token = typeof getToken === 'function' ? getToken() : null;
      
      const headers = {};

      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(API_BASE + endpoint, {
        method: 'POST',
        headers,
        body: formData,
      });

      if (!response.ok) {
        if (response.status === 401) {
          if (typeof setToken === 'function') {
            setToken(null);
          }
          window.location.href = '/login.html';
          throw new Error('Unauthorized');
        }
        const error = await response.json().catch(() => ({ message: 'Upload failed' }));
        throw new Error(error.message || `HTTP ${response.status}`);
      }

      return await response.json();
    },
  };

  // Эндпоинты API
  const ENDPOINTS = {
    // Аутентификация
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
    VERIFY: '/auth/verify',
    REFRESH: '/auth/refresh',
    ME: '/auth/me',

    // Посты
    POSTS: '/posts',
    POST_BY_ID: (id) => `/posts/${id}`,
    POST_LIKE: (id) => `/posts/${id}/like`,
    POST_UNLIKE: (id) => `/posts/${id}/unlike`,
    POST_COMMENT: (id) => `/posts/${id}/comment`,
    POST_SHARE: (id) => `/posts/${id}/share`,
    POST_BOOKMARK: (id) => `/posts/${id}/bookmark`,

    // Лента
    FEED: '/feed',
    FEED_POPULAR: '/feed/popular',
    FEED_FOLLOWING: '/feed/following',

    // Чаты
    CHATS: '/chats',
    CHAT_BY_ID: (id) => `/chats/${id}`,
    CHAT_MESSAGES: (id) => `/chats/${id}/messages`,
    CHAT_SEND_MESSAGE: (id) => `/chats/${id}/messages`,

    // Пользователи
    USERS: '/users',
    USER_BY_ID: (id) => `/users/${id}`,
    USER_BY_USERNAME: (username) => `/users/@${username}`,
    USERS_SEARCH: '/users/search',
    USERS_ACTIVE: '/users/active',
    USER_FOLLOW: (id) => `/users/${id}/follow`,
    USER_UNFOLLOW: (id) => `/users/${id}/unfollow`,

    // Уведомления
    NOTIFICATIONS: '/notifications',
    NOTIFICATIONS_MARK_READ: '/notifications/read',
    NOTIFICATIONS_COUNT: '/notifications/count',

    // Закладки
    BOOKMARKS: '/bookmarks',

    // Профиль
    PROFILE: '/profile',
    PROFILE_UPDATE: '/profile/update',
    PROFILE_AVATAR: '/profile/avatar',
  };

  global.API = API;
  global.ENDPOINTS = ENDPOINTS;
})(typeof window !== 'undefined' ? window : this);
