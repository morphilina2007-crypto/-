// Панель администратора (Admin Dashboard)
document.addEventListener('DOMContentLoaded', () => {
  // Настройки
  const ADMIN_PASSWORD_HASH = 'admin123'; // Пароль по умолчанию (простое текстовое сравнение для демонстрации)
  
  // DOM элементы
  const adminLoginBtn = document.getElementById('admin-login-btn');
  const adminLoginScreen = document.getElementById('admin-login-screen');
  const adminPasswordInput = document.getElementById('admin-password-input');
  const adminLoginSubmitBtn = document.getElementById('admin-login-submit-btn');
  const adminLoginCancelBtn = document.getElementById('admin-login-cancel-btn');
  const adminLoginError = document.getElementById('admin-login-error');
  
  const adminDashboard = document.getElementById('admin-dashboard');
  const adminLogoutBtn = document.getElementById('admin-logout-btn');
  
  // Табы
  const tabStatsBtn = document.getElementById('tab-stats');
  const tabQuestionsBtn = document.getElementById('tab-questions');
  const sectionStats = document.getElementById('admin-section-stats');
  const sectionQuestions = document.getElementById('admin-section-questions');
  
  // Вкладка статистики
  const statsTableBody = document.getElementById('stats-table-body');
  const clearHistoryBtn = document.getElementById('clear-history-btn');
  
  // Вкладка вопросов
  const filterCategory = document.getElementById('filter-category');
  const adminQuestionsList = document.getElementById('admin-questions-list');
  const addQuestionBtn = document.getElementById('add-question-btn');
  
  // Модальное окно создания/редактирования
  const questionModal = document.getElementById('question-modal');
  const modalTitle = document.getElementById('modal-title');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const modalCancelBtn = document.getElementById('modal-cancel-btn');
  const questionForm = document.getElementById('question-form');
  
  const formQuestionId = document.getElementById('form-question-id');
  const formCategory = document.getElementById('form-category');
  const formQuestionText = document.getElementById('form-question-text');
  const formExplanation = document.getElementById('form-explanation');
  
  // Очередь состояний
  let activeTab = 'stats'; // 'stats' | 'questions'
  let editingQuestionId = null;

  // --- Переход на экран входа ---
  adminLoginBtn.addEventListener('click', () => {
    // Скрываем все основные экраны
    document.getElementById('welcome-screen').classList.remove('active');
    document.getElementById('quiz-screen').classList.remove('active');
    document.getElementById('results-screen').classList.remove('active');
    adminDashboard.classList.remove('active');
    
    adminLoginScreen.classList.add('active');
    adminPasswordInput.value = '';
    adminPasswordInput.focus();
    adminLoginError.style.display = 'none';
  });

  // Отмена входа
  adminLoginCancelBtn.addEventListener('click', () => {
    adminLoginScreen.classList.remove('active');
    document.getElementById('welcome-screen').classList.add('active');
  });

  // Авторизация
  adminLoginSubmitBtn.addEventListener('click', handleLogin);
  adminPasswordInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleLogin();
  });

  function handleLogin() {
    const password = adminPasswordInput.value;
    if (password === ADMIN_PASSWORD_HASH) {
      adminLoginScreen.classList.remove('active');
      adminDashboard.classList.add('active');
      switchTab('stats');
      loadStats();
    } else {
      adminLoginError.textContent = 'Неверный пароль администратора!';
      adminLoginError.style.display = 'block';
      adminPasswordInput.focus();
    }
  }

  // Выход из админки
  adminLogoutBtn.addEventListener('click', () => {
    adminDashboard.classList.remove('active');
    document.getElementById('welcome-screen').classList.add('active');
  });

  // --- Навигация по табам ---
  tabStatsBtn.addEventListener('click', () => switchTab('stats'));
  tabQuestionsBtn.addEventListener('click', () => switchTab('questions'));

  function switchTab(tab) {
    activeTab = tab;
    
    tabStatsBtn.classList.remove('active');
    tabQuestionsBtn.classList.remove('active');
    sectionStats.classList.remove('active');
    sectionQuestions.classList.remove('active');
    
    if (tab === 'stats') {
      tabStatsBtn.classList.add('active');
      sectionStats.classList.add('active');
      loadStats();
    } else {
      tabQuestionsBtn.classList.add('active');
      sectionQuestions.classList.add('active');
      loadQuestionsList();
    }
  }

  // --- Вкладка статистики ---
  function loadStats() {
    const history = JSON.parse(localStorage.getItem('quiz_history')) || [];
    statsTableBody.innerHTML = '';
    
    if (history.length === 0) {
      statsTableBody.innerHTML = `
        <tr>
          <td colspan="6" class="empty-state">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="margin-bottom: 8px;"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M16 13H8"/><path d="M16 17H8"/><path d="M10 9H8"/></svg>
            <p>Статистика прохождений пуста.</p>
          </td>
        </tr>
      `;
      clearHistoryBtn.style.display = 'none';
      return;
    }

    clearHistoryBtn.style.display = 'inline-flex';

    // Сортировка по дате (свежие сверху)
    const sortedHistory = [...history].sort((a, b) => new Date(b.date) - new Date(a.date));

    sortedHistory.forEach((record, index) => {
      const row = document.createElement('tr');
      
      const date = new Date(record.date).toLocaleDateString('ru-RU', {
        day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit'
      });

      const categoryBadge = getCategoryBadge(record.category);
      const formattedTime = formatTimeSeconds(record.timeSeconds);
      
      let scoreClass = 'error';
      if (record.percent >= 80) scoreClass = 'success';
      else if (record.percent >= 50) scoreClass = 'info';

      row.innerHTML = `
        <td>${index + 1}</td>
        <td><strong>${escapeHTML(record.name)}</strong></td>
        <td>${categoryBadge}</td>
        <td><span class="stat-value ${scoreClass}" style="font-size: 1rem; font-weight:700;">${record.score}</span> / ${record.total} (${record.percent}%)</td>
        <td>${formattedTime}</td>
        <td style="color: var(--text-muted); font-size: 0.85rem;">${date}</td>
      `;

      statsTableBody.appendChild(row);
    });
  }

  // Очистка истории
  clearHistoryBtn.addEventListener('click', () => {
    if (confirm('Вы уверены, что хотите удалить всю историю прохождения тестов? Это действие необратимо.')) {
      localStorage.setItem('quiz_history', JSON.stringify([]));
      loadStats();
    }
  });

  // --- Вкладка управления вопросами ---
  filterCategory.addEventListener('change', loadQuestionsList);

  function loadQuestionsList() {
    const questions = JSON.parse(localStorage.getItem('quiz_questions')) || [];
    const filter = filterCategory.value;
    
    adminQuestionsList.innerHTML = '';
    
    const filteredQuestions = filter === 'all' 
      ? questions 
      : questions.filter(q => q.category === filter);

    if (filteredQuestions.length === 0) {
      adminQuestionsList.innerHTML = `
        <div class="empty-state">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="margin-bottom: 8px;"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          <p>В этой категории нет вопросов. Нажмите кнопку "Добавить вопрос".</p>
        </div>
      `;
      return;
    }

    filteredQuestions.forEach((q) => {
      const card = document.createElement('div');
      card.className = 'admin-question-card';

      const catBadge = getCategoryBadge(q.category);
      const correctAnswer = q.options[q.correct] || 'не выбран';

      card.innerHTML = `
        <div class="aq-details">
          <div class="aq-meta">
            ${catBadge}
            <span style="font-family: var(--font-mono); font-size:0.75rem; color: var(--text-muted);">ID: ${q.id}</span>
          </div>
          <div class="aq-text">${escapeHTML(q.question)}</div>
          <div class="aq-opts">
            <span>Всего ответов: ${q.options.length}</span> | 
            <span>Правильный: <span class="correct">${escapeHTML(correctAnswer)}</span></span>
          </div>
        </div>
        <div class="aq-actions">
          <button class="btn btn-sm btn-secondary edit-q-btn" data-id="${q.id}" title="Редактировать">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
          </button>
          <button class="btn btn-sm btn-danger delete-q-btn" data-id="${q.id}" title="Удалить">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
          </button>
        </div>
      `;

      // Привязка обработчиков событий
      card.querySelector('.edit-q-btn').addEventListener('click', () => openModal(q.id));
      card.querySelector('.delete-q-btn').addEventListener('click', () => deleteQuestion(q.id));

      adminQuestionsList.appendChild(card);
    });
  }

  // Удаление вопроса
  function deleteQuestion(id) {
    if (confirm(`Вы уверены, что хотите удалить вопрос с ID: ${id}?`)) {
      const questions = JSON.parse(localStorage.getItem('quiz_questions')) || [];
      const updated = questions.filter(q => q.id !== id);
      localStorage.setItem('quiz_questions', JSON.stringify(updated));
      loadQuestionsList();
    }
  }

  // --- Управление формой модального окна ---
  addQuestionBtn.addEventListener('click', () => openModal());
  modalCloseBtn.addEventListener('click', closeModal);
  modalCancelBtn.addEventListener('click', closeModal);

  function openModal(questionId = null) {
    editingQuestionId = questionId;
    questionForm.reset();
    
    // Генерируем опции по умолчанию
    renderOptionsInputs();

    if (questionId) {
      modalTitle.textContent = 'Редактировать вопрос';
      const questions = JSON.parse(localStorage.getItem('quiz_questions')) || [];
      const q = questions.find(item => item.id === questionId);
      
      if (q) {
        formQuestionId.value = q.id;
        formCategory.value = q.category;
        formQuestionText.value = q.question;
        formExplanation.value = q.explanation || '';
        
        // Заполняем варианты ответов
        renderOptionsInputs(q.options, q.correct);
      }
    } else {
      modalTitle.textContent = 'Добавить новый вопрос';
      formQuestionId.value = '';
      formCategory.value = 'javascript';
    }
    
    questionModal.classList.add('active');
  }

  function closeModal() {
    questionModal.classList.remove('active');
    editingQuestionId = null;
  }

  // Отрисовка полей вариантов ответов
  function renderOptionsInputs(options = ['', '', '', ''], correctIdx = 0) {
    const container = document.getElementById('modal-options-container');
    container.innerHTML = '';
    
    options.forEach((optValue, idx) => {
      const row = document.createElement('div');
      row.className = 'option-builder-row';
      
      const letter = String.fromCharCode(65 + idx);
      const isChecked = idx === correctIdx ? 'checked' : '';

      row.innerHTML = `
        <div class="option-badge">${letter}</div>
        <input type="text" class="input-control form-option-input" placeholder="Введите вариант ${letter}" value="${escapeHTML(optValue)}" required>
        <input type="radio" name="form-correct-option" value="${idx}" ${isChecked} title="Отметить как правильный">
      `;
      container.appendChild(row);
    });
  }

  // Сохранение вопроса (Создание / Редактирование)
  questionForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const category = formCategory.value;
    const questionText = formQuestionText.value.trim();
    const explanation = formExplanation.value.trim();

    // Получаем варианты ответов
    const optionElements = questionForm.querySelectorAll('.form-option-input');
    const options = Array.from(optionElements).map(el => el.value.trim());

    // Получаем правильный ответ
    const correctRadio = questionForm.querySelector('input[name="form-correct-option"]:checked');
    if (!correctRadio) {
      alert('Пожалуйста, выберите правильный вариант ответа!');
      return;
    }
    const correctIdx = parseInt(correctRadio.value);

    const questions = JSON.parse(localStorage.getItem('quiz_questions')) || [];

    if (editingQuestionId) {
      // Редактирование существующего
      const qIndex = questions.findIndex(q => q.id === editingQuestionId);
      if (qIndex > -1) {
        questions[qIndex].category = category;
        questions[qIndex].question = questionText;
        questions[qIndex].options = options;
        questions[qIndex].correct = correctIdx;
        questions[qIndex].explanation = explanation;
      }
    } else {
      // Создание нового
      const newId = 'custom_' + Date.now();
      const newQuestion = {
        id: newId,
        category: category,
        question: questionText,
        options: options,
        correct: correctIdx,
        explanation: explanation
      };
      questions.push(newQuestion);
    }

    localStorage.setItem('quiz_questions', JSON.stringify(questions));
    closeModal();
    loadQuestionsList();
  });

  // --- Хелперы форматирования ---
  function getCategoryBadge(category) {
    const names = {
      'javascript': { name: 'JavaScript', cls: 'badge-js' },
      'python': { name: 'Python', cls: 'badge-py' },
      'html_css': { name: 'HTML & CSS', cls: 'badge-html' }
    };

    const details = names[category] || { name: category.toUpperCase(), cls: 'badge-custom' };
    return `<span class="badge ${details.cls}">${escapeHTML(details.name)}</span>`;
  }

  function formatTimeSeconds(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}м ${secs}с`;
  }

  function escapeHTML(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
});
