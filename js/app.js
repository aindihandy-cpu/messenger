/**
 * Основное приложение Blackmess
 * Загрузка данных с сервера через API
 */
(function (global) {
  'use strict';

  // Состояние приложения
  const state = {
    posts: [],
    chats: [],
    activeUsers: [],
    currentUser: null,
    loading: false,
    error: null,
  };

  // DOM элементы
  const elements = {
    feedContent: null,
    chatsList: null,
    activeUsers: null,
    navItems: null,
    contentTabs: null,
  };

  /**
   * Инициализация приложения
   */
  async function init() {
    // Кэшируем DOM элементы
    elements.feedContent = document.getElementById('feed-content');
    elements.chatsList = document.getElementById('chats-list');
    elements.activeUsers = document.getElementById('active-users');
    elements.navItems = document.querySelectorAll('.nav-item');
    elements.contentTabs = document.querySelectorAll('.content-tab');

    // Проверяем авторизацию
    const token = typeof getToken === 'function' ? getToken() : null;
    
    if (!token) {
      // Если нет токена - перенаправляем на login
      window.location.href = '/login.html';
      return;
    }

    // Загружаем данные пользователя
    await loadCurrentUser();

    // Загружаем основной контент
    await Promise.all([
      loadFeed(),
      loadChats(),
      loadActiveUsers(),
    ]);

    // Настраиваем обработчики событий
    setupEventListeners();

    // Запускаем периодическое обновление
    startAutoRefresh();
  }

  /**
   * Загрузка текущего пользователя
   */
  async function loadCurrentUser() {
    try {
      if (typeof API !== 'undefined' && ENDPOINTS) {
        state.currentUser = await API.get(ENDPOINTS.ME);
      }
    } catch (error) {
      console.error('Failed to load current user:', error);
      // Если ошибка 401, то редирект уже произошёл в API клиенте
      if (error.message !== 'Unauthorized') {
        showError('Не удалось загрузить профиль пользователя');
      }
    }
  }

  /**
   * Загрузка ленты постов
   */
  async function loadFeed() {
    if (state.loading) return;
    
    state.loading = true;
    showLoading(elements.feedContent);

    try {
      if (typeof API !== 'undefined' && ENDPOINTS) {
        const response = await API.get(ENDPOINTS.FEED, { limit: 20 });
        state.posts = response.data || response.posts || [];
        renderPosts();
      } else {
        // Fallback для тестирования без API
        renderPosts();
      }
    } catch (error) {
      console.error('Failed to load feed:', error);
      showErrorInContainer(elements.feedContent, 'Не удалось загрузить ленту');
    } finally {
      state.loading = false;
    }
  }

  /**
   * Загрузка списка чатов
   */
  async function loadChats() {
    try {
      if (typeof API !== 'undefined' && ENDPOINTS) {
        const response = await API.get(ENDPOINTS.CHATS, { limit: 20 });
        state.chats = response.data || response.chats || [];
        renderChats();
      } else {
        // Fallback для тестирования без API
        renderChats();
      }
    } catch (error) {
      console.error('Failed to load chats:', error);
      showErrorInContainer(elements.chatsList, 'Не удалось загрузить чаты');
    }
  }

  /**
   * Загрузка активных пользователей
   */
  async function loadActiveUsers() {
    try {
      if (typeof API !== 'undefined' && ENDPOINTS) {
        const response = await API.get(ENDPOINTS.USERS_ACTIVE, { limit: 10 });
        state.activeUsers = response.data || response.users || [];
        renderActiveUsers();
      } else {
        // Fallback для тестирования без API
        renderActiveUsers();
      }
    } catch (error) {
      console.error('Failed to load active users:', error);
    }
  }

  /**
   * Рендеринг постов
   */
  function renderPosts() {
    if (!elements.feedContent) return;

    if (!state.posts || state.posts.length === 0) {
      elements.feedContent.innerHTML = `
        <div class="empty-state">
          <i class="fa-regular fa-newspaper"></i>
          <h3>Лента пуста</h3>
          <p>Здесь появятся посты от пользователей, на которых вы подпишетесь</p>
        </div>
      `;
      return;
    }

    elements.feedContent.innerHTML = state.posts.map(post => {
      const timeAgo = formatTimeAgo(post.created_at || post.time);
      const avatarHtml = post.avatar_url || post.avatar 
        ? `<img src="${post.avatar_url || post.avatar}" alt="${post.author_name || post.author}">`
        : (post.author_name || post.author || '?').charAt(0).toUpperCase();
      
      const imageHtml = post.image_url || post.image 
        ? `<div class="post-image"><img src="${post.image_url || post.image}" alt="Post image" loading="lazy"></div>` 
        : '';

      return `
        <div class="post-card" data-post-id="${post.id}">
          <div class="post-header">
            <div class="post-avatar">
              ${avatarHtml}
            </div>
            <div style="flex: 1;">
              <div class="post-author-name">${escapeHtml(post.author_name || post.author || 'Аноним')}</div>
              <div class="post-author-handle">${post.author_username || post.handle || ''}${post.author_username || post.handle ? ' · ' : ''}${timeAgo}</div>
            </div>
          </div>
          <div class="post-content">${escapeHtml(post.content || post.text || '')}</div>
          ${imageHtml}
          <div class="post-stats">
            <button class="post-action ${post.is_liked || post.liked ? 'liked' : ''}" onclick="window.App.toggleLike(${post.id})">
              <i class="fa-${post.is_liked || post.liked ? 'solid' : 'regular'} fa-heart"></i>
              <span>${formatCount(post.likes_count || post.likes || 0)}</span>
            </button>
            <button class="post-action" onclick="window.App.openComments(${post.id})">
              <i class="fa-regular fa-comment"></i>
              <span>${formatCount(post.comments_count || post.comments || 0)}</span>
            </button>
            <button class="post-action" onclick="window.App.toggleBookmark(${post.id})">
              <i class="fa-${post.is_bookmarked || post.bookmarked ? 'solid' : 'regular'} fa-bookmark"></i>
            </button>
            <button class="post-action" onclick="window.App.sharePost(${post.id})">
              <i class="fa-solid fa-share-nodes"></i>
              <span>${formatCount(post.shares_count || post.shares || 0)}</span>
            </button>
          </div>
        </div>
      `;
    }).join('');
  }

  /**
   * Рендеринг чатов
   */
  function renderChats() {
    if (!elements.chatsList) return;

    if (!state.chats || state.chats.length === 0) {
      elements.chatsList.innerHTML = `
        <div class="empty-state small">
          <i class="fa-regular fa-comments"></i>
          <p>Нет активных чатов</p>
        </div>
      `;
      return;
    }

    elements.chatsList.innerHTML = state.chats.map(chat => {
      const avatarHtml = chat.avatar_url || chat.avatar 
        ? `<img src="${chat.avatar_url || chat.avatar}" alt="${chat.name}">`
        : (chat.name || '?').charAt(0).toUpperCase();
      
      const lastMessageTime = formatTimeAgo(chat.last_message_at || chat.time);

      return `
        <div class="chat-item" data-chat-id="${chat.id}" onclick="window.App.openChat(${chat.id})">
          <div class="chat-avatar-wrapper">
            <div class="chat-avatar">
              ${avatarHtml}
            </div>
            <div class="online-indicator ${chat.is_online || chat.online ? '' : 'offline'}"></div>
          </div>
          <div class="chat-info">
            <div class="chat-name">${escapeHtml(chat.name || chat.title || 'Чат')}</div>
            <div class="chat-preview">${escapeHtml(chat.last_message || chat.preview || '')}</div>
          </div>
          <div class="chat-meta">
            <div class="chat-time">${lastMessageTime}</div>
            ${(chat.unread_count || chat.unread || 0) > 0 ? `<div class="unread-badge">${chat.unread_count || chat.unread}</div>` : ''}
          </div>
        </div>
      `;
    }).join('');
  }

  /**
   * Рендеринг активных пользователей
   */
  function renderActiveUsers() {
    if (!elements.activeUsers) return;

    if (!state.activeUsers || state.activeUsers.length === 0) {
      elements.activeUsers.innerHTML = '';
      return;
    }

    elements.activeUsers.innerHTML = state.activeUsers.map(user => {
      const avatarHtml = user.avatar_url || user.avatar 
        ? `<img src="${user.avatar_url || user.avatar}" alt="${user.name}">`
        : (user.name || user.username || '?').charAt(0).toUpperCase();

      return `
        <div class="active-user" onclick="window.App.openUserProfile(${user.id})">
          <div class="active-user-avatar">
            ${avatarHtml}
          </div>
          <div class="active-user-name">${escapeHtml(user.name || user.username || 'User')}</div>
        </div>
      `;
    }).join('');
  }

  /**
   * Лайк поста
   */
  async function toggleLike(postId) {
    const post = state.posts.find(p => p.id === postId);
    if (!post) return;

    try {
      if (typeof API !== 'undefined' && ENDPOINTS) {
        if (post.is_liked || post.liked) {
          await API.post(ENDPOINTS.POST_UNLIKE(postId));
          post.is_liked = false;
          post.liked = false;
          post.likes_count = (post.likes_count || post.likes || 0) - 1;
        } else {
          await API.post(ENDPOINTS.POST_LIKE(postId));
          post.is_liked = true;
          post.liked = true;
          post.likes_count = (post.likes_count || post.likes || 0) + 1;
        }
        renderPosts();
      } else {
        // Fallback для демонстрации
        post.is_liked = !post.is_liked;
        post.liked = post.is_liked;
        post.likes_count = (post.likes_count || post.likes || 0) + (post.is_liked ? 1 : -1);
        renderPosts();
      }
    } catch (error) {
      console.error('Failed to toggle like:', error);
      showError('Не удалось изменить лайк');
    }
  }

  /**
   * Закладка поста
   */
  async function toggleBookmark(postId) {
    const post = state.posts.find(p => p.id === postId);
    if (!post) return;

    try {
      if (typeof API !== 'undefined' && ENDPOINTS) {
        await API.post(ENDPOINTS.POST_BOOKMARK(postId));
        post.is_bookmarked = !post.is_bookmarked;
        post.bookmarked = post.is_bookmarked;
        renderPosts();
      }
    } catch (error) {
      console.error('Failed to toggle bookmark:', error);
      showError('Не удалось изменить закладку');
    }
  }

  /**
   * Открыть комментарии к посту
   */
  function openComments(postId) {
    console.log('Open comments for post:', postId);
    // TODO: Реализовать открытие модального окна с комментариями
    showNotification('Комментарии скоро будут доступны');
  }

  /**
   * Поделиться постом
   */
  async function sharePost(postId) {
    const post = state.posts.find(p => p.id === postId);
    if (!post) return;

    try {
      if (typeof API !== 'undefined' && ENDPOINTS) {
        await API.post(ENDPOINTS.POST_SHARE(postId));
        post.shares_count = (post.shares_count || post.shares || 0) + 1;
        renderPosts();
        showNotification('Пост поделились');
      } else {
        // Fallback для демонстрации
        post.shares_count = (post.shares_count || post.shares || 0) + 1;
        renderPosts();
        showNotification('Пост поделились');
      }
    } catch (error) {
      console.error('Failed to share post:', error);
    }
  }

  /**
   * Открыть чат
   */
  function openChat(chatId) {
    console.log('Open chat:', chatId);
    // TODO: Реализовать переход к чату или открытие модального окна
    showNotification('Чат скоро будет доступен');
  }

  /**
   * Открыть профиль пользователя
   */
  function openUserProfile(userId) {
    console.log('Open user profile:', userId);
    // TODO: Реализовать переход к профилю
    showNotification('Профиль скоро будет доступен');
  }

  /**
   * Настройка обработчиков событий
   */
  function setupEventListeners() {
    // Переключение табов
    elements.contentTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        elements.contentTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        
        const tabName = tab.textContent.toLowerCase();
        if (tabName === 'посты' || tabName === 'posts') {
          loadFeed();
        } else if (tabName === 'чаты' || tabName === 'chats') {
          loadChats();
        }
      });
    });

    // Навигация
    elements.navItems.forEach(item => {
      item.addEventListener('click', () => {
        elements.navItems.forEach(i => i.classList.remove('active'));
        item.classList.add('active');
        
        // TODO: Обработка навигации по разделам
      });
    });

    // Кнопка создания поста
    const createPostBtn = document.querySelector('.create-post-btn');
    if (createPostBtn) {
      createPostBtn.addEventListener('click', () => {
        showNotification('Создание поста скоро будет доступно');
      });
    }
  }

  /**
   * Автообновление данных
   */
  function startAutoRefresh() {
    // Обновляем чаты и активных пользователей каждые 30 секунд
    setInterval(() => {
      loadChats();
      loadActiveUsers();
    }, 30000);

    // Обновляем ленту каждые 60 секунд
    setInterval(() => {
      loadFeed();
    }, 60000);
  }

  /**
   * Утилитарные функции
   */
  function showLoading(container) {
    if (!container) return;
    container.innerHTML = `
      <div class="loading-state">
        <i class="fa-solid fa-circle-notch fa-spin"></i>
        <p>Загрузка...</p>
      </div>
    `;
  }

  function showError(message) {
    console.error(message);
    // TODO: Показать тост уведомление
  }

  function showErrorInContainer(container, message) {
    if (!container) return;
    container.innerHTML = `
      <div class="error-state">
        <i class="fa-solid fa-triangle-exclamation"></i>
        <p>${escapeHtml(message)}</p>
        <button class="retry-btn" onclick="window.App.refresh()">Попробовать снова</button>
      </div>
    `;
  }

  function showNotification(message) {
    // Создаём тост уведомление
    const toast = document.createElement('div');
    toast.className = 'toast-notification';
    toast.innerHTML = `
      <i class="fa-solid fa-circle-info"></i>
      <span>${escapeHtml(message)}</span>
    `;
    toast.style.cssText = `
      position: fixed;
      bottom: 24px;
      left: 50%;
      transform: translateX(-50%);
      background: var(--bg-card-hover);
      border: 1px solid var(--border-light);
      padding: 12px 24px;
      border-radius: var(--radius-full);
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 14px;
      color: var(--text-primary);
      z-index: 10000;
      animation: slideUp 0.3s var(--ease-out);
    `;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
      toast.style.animation = 'slideDown 0.3s var(--ease-out) forwards';
      setTimeout(() => toast.remove(), 300);
    }, 2000);
  }

  function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function formatCount(count) {
    if (count >= 1000000) {
      return (count / 1000000).toFixed(1) + 'M';
    }
    if (count >= 1000) {
      return (count / 1000).toFixed(1) + 'K';
    }
    return count.toString();
  }

  function formatTimeAgo(date) {
    if (!date) return '';
    
    const now = new Date();
    const past = new Date(date);
    const diffMs = now - past;
    const diffSec = Math.round(diffMs / 1000);
    const diffMin = Math.round(diffSec / 60);
    const diffHour = Math.round(diffMin / 60);
    const diffDay = Math.round(diffHour / 24);

    if (diffSec < 60) {
      return 'только что';
    } else if (diffMin < 60) {
      return `${diffMin}м назад`;
    } else if (diffHour < 24) {
      return `${diffHour}ч назад`;
    } else if (diffDay < 7) {
      return `${diffDay}д назад`;
    } else {
      return past.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
    }
  }

  /**
   * Публичный API приложения
   */
  global.App = {
    init,
    refresh: () => {
      loadFeed();
      loadChats();
      loadActiveUsers();
    },
    toggleLike,
    toggleBookmark,
    openComments,
    sharePost,
    openChat,
    openUserProfile,
    getState: () => state,
  };

  // Автозапуск после загрузки DOM
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(typeof window !== 'undefined' ? window : this);
