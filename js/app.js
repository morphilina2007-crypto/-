// Логика проведения тестирования (Quiz)
document.addEventListener('DOMContentLoaded', () => {
  // Инициализация базы данных вопросов в localStorage
  if (!localStorage.getItem('quiz_questions')) {
    localStorage.setItem('quiz_questions', JSON.stringify(DEFAULT_QUESTIONS));
  }

  // --- Состояния приложения ---
  let questions = JSON.parse(localStorage.getItem('quiz_questions'));
  let currentQuizQuestions = [];
  let currentQuestionIndex = 0;
  let userAnswers = {}; // { questionId: selectedIndex }
  let flaggedQuestions = new Set(); // Помеченные флажком вопросы
  let quizTimer = null;
  let timeRemaining = 0;
  let totalQuizTime = 0; // в секундах
  let username = '';
  let selectedCategory = '';
  let quizStartTime = null;

  // Константы таймера
  const SECONDS_PER_QUESTION = 60; // 60 секунд на один вопрос

  // --- DOM элементы ---
  const screens = {
    welcome: document.getElementById('welcome-screen'),
    quiz: document.getElementById('quiz-screen'),
    results: document.getElementById('results-screen')
  };

  const usernameInput = document.getElementById('username-input');
  const startQuizBtn = document.getElementById('start-quiz-btn');
  const categoryCards = document.querySelectorAll('.category-card');
  
  // Элементы квиза
  const quizCategoryEl = document.getElementById('quiz-category-name');
  const progressTextEl = document.getElementById('quiz-progress-text');
  const progressBarFill = document.getElementById('progress-bar-fill');
  const timerBar = document.getElementById('timer-bar');
  const timerText = document.getElementById('timer-text');
  const questionTextEl = document.getElementById('question-text');
  const optionsListEl = document.getElementById('options-list');
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');
  const flagBtn = document.getElementById('flag-btn');
  const navDotsContainer = document.getElementById('nav-dots');

  // Элементы результатов
  const resultTitleEl = document.getElementById('result-title');
  const resultSubtitleEl = document.getElementById('result-subtitle');
  const scoreBar = document.getElementById('score-bar');
  const scoreNumberEl = document.getElementById('score-number');
  const scoreTotalEl = document.getElementById('score-total');
  
  const statCorrectEl = document.getElementById('stat-correct');
  const statIncorrectEl = document.getElementById('stat-incorrect');
  const statTimeEl = document.getElementById('stat-time');
  
  const reportListEl = document.getElementById('report-list');
  const downloadReportBtn = document.getElementById('download-report-btn');
  const restartBtn = document.getElementById('restart-btn');

  // Кнопки навигации по шапке
  const homeBtn = document.getElementById('home-btn');
  const adminLoginBtn = document.getElementById('admin-login-btn');

  // --- Функции управления экранами ---
  function showScreen(screenKey) {
    Object.values(screens).forEach(screen => screen.classList.remove('active'));
    screens[screenKey].classList.add('active');
    
    // Закрываем админку, если переходим на другой экран
    const adminDashboard = document.getElementById('admin-dashboard');
    const adminLogin = document.getElementById('admin-login-screen');
    if (adminDashboard) adminDashboard.classList.remove('active');
    if (adminLogin) adminLogin.classList.remove('active');
  }

  // --- Логика выбора категории ---
  categoryCards.forEach(card => {
    card.addEventListener('click', () => {
      categoryCards.forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      selectedCategory = card.getAttribute('data-category');
    });
  });

  // --- Запуск квиза ---
  startQuizBtn.addEventListener('click', () => {
    username = usernameInput.value.trim();
    if (!username) {
      alert('Пожалуйста, введите ваше имя!');
      usernameInput.focus();
      return;
    }

    if (!selectedCategory) {
      alert('Пожалуйста, выберите тему тестирования!');
      return;
    }

    startQuiz(username, selectedCategory);
  });

  function startQuiz(name, category) {
    // Перезагружаем вопросы из localStorage (на случай изменений администратором)
    questions = JSON.parse(localStorage.getItem('quiz_questions')) || DEFAULT_QUESTIONS;
    
    // Фильтруем по категории
    currentQuizQuestions = questions.filter(q => q.category === category);
    
    if (currentQuizQuestions.length === 0) {
      alert('В выбранной категории пока нет вопросов! Добавьте их через панель администратора.');
      return;
    }

    // Сброс состояний
    currentQuestionIndex = 0;
    userAnswers = {};
    flaggedQuestions.clear();
    quizStartTime = new Date();
    
    // Настройка таймера
    totalQuizTime = currentQuizQuestions.length * SECONDS_PER_QUESTION;
    timeRemaining = totalQuizTime;
    
    showScreen('quiz');
    setupQuestionNavigation();
    loadQuestion(0);
    startTimer();
  }

  // --- Таймер ---
  function startTimer() {
    if (quizTimer) clearInterval(quizTimer);
    updateTimerUI();
    
    quizTimer = setInterval(() => {
      timeRemaining--;
      updateTimerUI();
      
      if (timeRemaining <= 0) {
        clearInterval(quizTimer);
        finishQuiz(true); // Завершить принудительно по таймеру
      }
    }, 1000);
  }

  function updateTimerUI() {
    const minutes = Math.floor(timeRemaining / 60);
    const seconds = timeRemaining % 60;
    const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    
    timerText.textContent = timeString;

    // Рассчитываем длину дуги кругового индикатора
    // Длина окружности = 2 * PI * r = 2 * 3.14159 * 30 = 188.4
    const circumference = 188.4;
    const progress = timeRemaining / totalQuizTime;
    const offset = circumference * (1 - progress);
    
    timerBar.style.strokeDashoffset = offset;

    // Предупреждение при менее 15% оставшегося времени
    if (progress < 0.15) {
      timerBar.classList.add('warning');
      timerText.classList.add('warning');
    } else {
      timerBar.classList.remove('warning');
      timerText.classList.remove('warning');
    }
  }

  // --- Управление вопросами ---
  function loadQuestion(index) {
    currentQuestionIndex = index;
    const question = currentQuizQuestions[index];

    // Заголовки категории
    const categoryNames = {
      'javascript': 'JavaScript',
      'python': 'Python',
      'html_css': 'HTML & CSS'
    };
    quizCategoryEl.textContent = categoryNames[question.category] || question.category;
    
    // Прогресс
    progressTextEl.textContent = `Вопрос ${index + 1} из ${currentQuizQuestions.length}`;
    const progressPercent = ((index + 1) / currentQuizQuestions.length) * 100;
    progressBarFill.style.width = `${progressPercent}%`;

    // Текст вопроса (поддержка code разметки)
    questionTextEl.innerHTML = parseMarkdownCode(question.question);

    // Варианты ответов
    optionsListEl.innerHTML = '';
    question.options.forEach((option, idx) => {
      const optionItem = document.createElement('div');
      optionItem.className = 'option-item';
      if (userAnswers[question.id] === idx) {
        optionItem.classList.add('selected');
      }

      const letter = String.fromCharCode(65 + idx); // A, B, C, D...
      optionItem.innerHTML = `
        <div class="option-badge">${letter}</div>
        <div class="option-text">${escapeHTML(option)}</div>
      `;

      optionItem.addEventListener('click', () => {
        selectOption(question.id, idx);
      });

      optionsListEl.appendChild(optionItem);
    });

    // Навигация
    prevBtn.disabled = index === 0;
    if (index === currentQuizQuestions.length - 1) {
      nextBtn.innerHTML = `Завершить <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>`;
      nextBtn.classList.remove('btn-primary');
      nextBtn.classList.add('btn-accent');
    } else {
      nextBtn.innerHTML = `Далее <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>`;
      nextBtn.classList.remove('btn-accent');
      nextBtn.classList.add('btn-primary');
    }

    // Состояние флажка
    if (flaggedQuestions.has(question.id)) {
      flagBtn.classList.add('flagged');
      flagBtn.title = "Снять пометку";
    } else {
      flagBtn.classList.remove('flagged');
      flagBtn.title = "Пометить вопрос как сложный";
    }

    updateNavigationDots();
  }

  function selectOption(questionId, optionIdx) {
    userAnswers[questionId] = optionIdx;
    
    // Визуальное обновление выбора
    const options = optionsListEl.querySelectorAll('.option-item');
    options.forEach((opt, idx) => {
      if (idx === optionIdx) {
        opt.classList.add('selected');
      } else {
        opt.classList.remove('selected');
      }
    });

    // Отмечаем точку навигации как отвеченную
    const dot = navDotsContainer.children[currentQuestionIndex];
    if (dot) dot.classList.add('answered');
  }

  function toggleFlag() {
    const question = currentQuizQuestions[currentQuestionIndex];
    if (flaggedQuestions.has(question.id)) {
      flaggedQuestions.delete(question.id);
      flagBtn.classList.remove('flagged');
    } else {
      flaggedQuestions.add(question.id);
      flagBtn.classList.add('flagged');
    }
    updateNavigationDots();
  }

  flagBtn.addEventListener('click', toggleFlag);

  // --- Построение навигационных точек ---
  function setupQuestionNavigation() {
    navDotsContainer.innerHTML = '';
    currentQuizQuestions.forEach((_, idx) => {
      const dot = document.createElement('div');
      dot.className = 'nav-dot';
      dot.addEventListener('click', () => {
        loadQuestion(idx);
      });
      navDotsContainer.appendChild(dot);
    });
  }

  function updateNavigationDots() {
    Array.from(navDotsContainer.children).forEach((dot, idx) => {
      dot.className = 'nav-dot';
      if (idx === currentQuestionIndex) {
        dot.classList.add('active');
      }
      const q = currentQuizQuestions[idx];
      if (userAnswers[q.id] !== undefined) {
        dot.classList.add('answered');
      }
      if (flaggedQuestions.has(q.id)) {
        dot.classList.add('flagged');
      }
    });
  }

  // --- Переходы по кнопкам ---
  prevBtn.addEventListener('click', () => {
    if (currentQuestionIndex > 0) {
      loadQuestion(currentQuestionIndex - 1);
    }
  });

  nextBtn.addEventListener('click', () => {
    if (currentQuestionIndex < currentQuizQuestions.length - 1) {
      loadQuestion(currentQuestionIndex + 1);
    } else {
      // Подтверждение завершения, если не все вопросы отвечены
      const unansweredCount = currentQuizQuestions.length - Object.keys(userAnswers).length;
      if (unansweredCount > 0) {
        const confirmFinish = confirm(`Вы ответили не на все вопросы. Осталось без ответа: ${unansweredCount}. Всё равно завершить тест?`);
        if (!confirmFinish) return;
      }
      finishQuiz(false);
    }
  });

  // --- Завершение квиза и подсчет результатов ---
  function finishQuiz(isTimeout = false) {
    if (quizTimer) clearInterval(quizTimer);
    
    const timeSpentSeconds = totalQuizTime - timeRemaining;
    const minutesSpent = Math.floor(timeSpentSeconds / 60);
    const secondsSpent = timeSpentSeconds % 60;
    const timeSpentStr = `${minutesSpent} мин. ${secondsSpent} сек.`;

    let correctCount = 0;
    const resultsDetails = [];

    currentQuizQuestions.forEach((question, idx) => {
      const userAnswer = userAnswers[question.id];
      const isCorrect = userAnswer === question.correct;
      if (isCorrect) correctCount++;

      resultsDetails.push({
        questionNumber: idx + 1,
        questionText: question.question,
        options: question.options,
        correctIdx: question.correct,
        userAnswerIdx: userAnswer,
        isCorrect: isCorrect,
        explanation: question.explanation
      });
    });

    const scorePercent = Math.round((correctCount / currentQuizQuestions.length) * 100);

    // Сохранение в историю (localStorage)
    saveResultToHistory(username, selectedCategory, correctCount, currentQuizQuestions.length, scorePercent, timeSpentSeconds);

    // Отображение результатов
    showScreen('results');
    renderResultsUI(correctCount, currentQuizQuestions.length, scorePercent, timeSpentStr, resultsDetails, isTimeout);
  }

  function saveResultToHistory(name, category, score, total, percent, seconds) {
    const history = JSON.parse(localStorage.getItem('quiz_history')) || [];
    const record = {
      id: 'history_' + Date.now(),
      name: name,
      category: category,
      score: score,
      total: total,
      percent: percent,
      timeSeconds: seconds,
      date: new Date().toISOString()
    };
    history.push(record);
    localStorage.setItem('quiz_history', JSON.stringify(history));
  }

  function renderResultsUI(score, total, percent, timeStr, details, isTimeout) {
    // Название заголовка в зависимости от успеха
    if (isTimeout) {
      resultTitleEl.innerHTML = `Время вышло, <span>${escapeHTML(username)}</span>!`;
      resultSubtitleEl.textContent = 'Тест был принудительно завершен, так как истекло выделенное время.';
    } else if (percent >= 80) {
      resultTitleEl.innerHTML = `Отличный результат, <span>${escapeHTML(username)}</span>!`;
      resultSubtitleEl.textContent = 'Потрясающе! Вы продемонстрировали глубокие знания в этой теме.';
    } else if (percent >= 50) {
      resultTitleEl.innerHTML = `Хорошая работа, <span>${escapeHTML(username)}</span>!`;
      resultSubtitleEl.textContent = 'Вы успешно прошли тест, но есть возможность улучшить свои знания.';
    } else {
      resultTitleEl.innerHTML = `Попробуйте еще раз, <span>${escapeHTML(username)}</span>!`;
      resultSubtitleEl.textContent = 'К сожалению, этого недостаточно для успешного прохождения. Рекомендуем повторить теорию.';
    }

    // Круговой индикатор процента результатов
    // Длина окружности = 2 * PI * r = 2 * 3.14159 * 80 = 502.4
    const circumference = 502.4;
    const offset = circumference * (1 - (percent / 100));
    
    // Анимированное заполнение круга
    scoreBar.style.strokeDashoffset = circumference; // сброс
    setTimeout(() => {
      scoreBar.style.strokeDashoffset = offset;
    }, 150);

    scoreNumberEl.textContent = `${percent}%`;
    scoreTotalEl.textContent = `${score} из ${total} правильных`;

    // Сетка статистики
    statCorrectEl.textContent = score;
    statIncorrectEl.textContent = total - score;
    statTimeEl.textContent = timeStr;

    // Генерация детального отчета
    reportListEl.innerHTML = '';
    details.forEach(item => {
      const reportItem = document.createElement('div');
      reportItem.className = `report-item ${item.isCorrect ? 'correct' : 'incorrect'}`;

      const optionsHTML = item.options.map((opt, oIdx) => {
        let optClass = 'report-opt';
        if (oIdx === item.correctIdx) {
          optClass += ' correct-answer';
        } else if (oIdx === item.userAnswerIdx && !item.isCorrect) {
          optClass += ' user-wrong-answer';
        }
        
        const letter = String.fromCharCode(65 + oIdx);
        return `<div class="${optClass}"><strong>${letter}.</strong> ${escapeHTML(opt)}</div>`;
      }).join('');

      const statusText = item.isCorrect ? 'Правильно' : (item.userAnswerIdx === undefined ? 'Пропущено' : 'Неправильно');

      reportItem.innerHTML = `
        <div class="report-q-header">
          <div class="report-q-num">Вопрос ${item.questionNumber}</div>
          <div class="report-q-status">${statusText}</div>
        </div>
        <div class="report-q-text">${parseMarkdownCode(item.questionText)}</div>
        <div class="report-options">
          ${optionsHTML}
        </div>
        ${item.explanation ? `
          <div class="report-explanation">
            <strong>Объяснение:</strong> ${escapeHTML(item.explanation)}
          </div>
        ` : ''}
      `;
      reportListEl.appendChild(reportItem);
    });

    // Настройка кнопки скачивания результатов
    downloadReportBtn.onclick = () => {
      downloadResultsTxt(username, selectedCategory, score, total, percent, timeStr, details);
    };
  }

  // --- Генерация TXT-сертификата о прохождении ---
  function downloadResultsTxt(name, category, score, total, percent, timeStr, details) {
    const categoryNames = {
      'javascript': 'JavaScript',
      'python': 'Python',
      'html_css': 'HTML & CSS'
    };
    const catName = categoryNames[category] || category;
    
    let fileContent = `==================================================\n`;
    fileContent += `            СЕРТИФИКАТ О ПРОХОЖДЕНИИ ТЕСТА          \n`;
    fileContent += `==================================================\n\n`;
    fileContent += ` Кандидат:     ${name}\n`;
    fileContent += ` Направление:  ${catName}\n`;
    fileContent += ` Дата:         ${new Date().toLocaleDateString('ru-RU')} в ${new Date().toLocaleTimeString('ru-RU')}\n`;
    fileContent += ` Результат:    ${score} из ${total} правильных ответов (${percent}%)\n`;
    fileContent += ` Время теста:  ${timeStr}\n`;
    fileContent += ` Статус:       ${percent >= 60 ? 'ТЕСТ СДАН УСПЕШНО' : 'ТЕСТ НЕ СДАН'}\n\n`;
    fileContent += `==================================================\n`;
    fileContent += `               ДЕТАЛИЗИРОВАННЫЙ ОТЧЕТ             \n`;
    fileContent += `==================================================\n\n`;

    details.forEach(item => {
      fileContent += `Вопрос ${item.questionNumber}: ${item.questionText.replace(/<\/?[^>]+(>|$)/g, "")}\n`;
      
      item.options.forEach((opt, oIdx) => {
        const letter = String.fromCharCode(65 + oIdx);
        let prefix = `  [ ] ${letter}. `;
        if (oIdx === item.correctIdx) {
          prefix = `  [*] ${letter}. `; // правильный ответ
        } else if (oIdx === item.userAnswerIdx && !item.isCorrect) {
          prefix = `  [x] ${letter}. `; // выбранный неправильный ответ
        }
        fileContent += `${prefix}${opt}\n`;
      });

      const status = item.isCorrect ? 'ВЕРНО' : (item.userAnswerIdx === undefined ? 'ПРОПУЩЕНО' : 'НЕВЕРНО');
      fileContent += `Вердикт: ${status}\n`;
      if (item.explanation) {
        fileContent += `Объяснение: ${item.explanation}\n`;
      }
      fileContent += `--------------------------------------------------\n\n`;
    });

    fileContent += `Создано в системе Quiz App по программированию.\n`;

    const blob = new Blob([fileContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Quiz_Result_${name.replace(/\s+/g, '_')}_${category}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  // --- Перезапуск теста ---
  restartBtn.addEventListener('click', () => {
    showScreen('welcome');
  });

  homeBtn.addEventListener('click', () => {
    if (quizTimer) {
      const confirmHome = confirm('Вы действительно хотите прервать текущий тест? Прогресс будет потерян.');
      if (!confirmHome) return;
      clearInterval(quizTimer);
    }
    showScreen('welcome');
  });

  // --- Утилитные функции форматирования ---
  function escapeHTML(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // Парсинг тегов <code> и блоков кода
  function parseMarkdownCode(text) {
    let escaped = escapeHTML(text);
    // Заменяем блоки кода ```javascript ... ```
    escaped = escaped.replace(/```(javascript|python|html|css)?\n([\s\S]*?)```/g, (match, lang, code) => {
      return `<pre><code class="language-${lang || 'txt'}">${code}</code></pre>`;
    });
    // Заменяем строчный код `code`
    escaped = escaped.replace(/`([^`]+)`/g, '<code>$1</code>');
    return escaped;
  }
});
