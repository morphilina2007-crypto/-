// База вопросов по умолчанию для тестирования по программированию
const DEFAULT_QUESTIONS = [
  // --- JAVASCRIPT ---
  {
    id: "js_1",
    category: "javascript",
    question: "Каков будет результат выражения: typeof null в JavaScript?",
    options: ["'null'", "'undefined'", "'object'", "'function'"],
    correct: 2,
    explanation: "В JavaScript typeof null возвращает 'object'. Это известная историческая ошибка реализации языка, оставленная для обратной совместимости."
  },
  {
    id: "js_2",
    category: "javascript",
    question: "Какой метод используется для добавления одного или нескольких элементов в конец массива и возвращает новую длину массива?",
    options: ["push()", "pop()", "shift()", "unshift()"],
    correct: 0,
    explanation: "Метод push() добавляет элементы в конец массива, а unshift() — в начало. pop() и shift() удаляют элементы с конца и начала соответственно."
  },
  {
    id: "js_3",
    category: "javascript",
    question: "Какое из следующих сравнений вернет true?",
    options: ["0 == false", "0 === false", "null == undefined", "Варианты 1 и 3"],
    correct: 3,
    explanation: "При нестрогом сравнении (==) 0 приводится к false (возвращает true), и null == undefined также возвращает true. При строгом сравнении (===) типы не приводятся."
  },
  {
    id: "js_4",
    category: "javascript",
    question: "Что делает метод Promise.all()?",
    options: [
      "Запускает промисы последовательно и возвращает результат первого выполнившегося",
      "Ожидает выполнения всех промисов и возвращает массив их результатов, либо отклоняется, если любой из них отклонен",
      "Запускает первый попавшийся промис",
      "Отменяет выполнение всех активных промисов"
    ],
    correct: 1,
    explanation: "Promise.all() принимает массив промисов и возвращает один промис, который разрешается, когда разрешатся все переданные промисы, или отклоняется при первой ошибке любого из них."
  },
  {
    id: "js_5",
    category: "javascript",
    question: "Какое ключевое слово используется для объявления переменной с блочной областью видимости, которую нельзя переприсвоить?",
    options: ["var", "let", "const", "set"],
    correct: 2,
    explanation: "Ключевое слово const объявляет константу с блочной областью видимости. Переменную let можно переприсвоить, а var имеет область видимости функции."
  },

  // --- PYTHON ---
  {
    id: "py_1",
    category: "python",
    question: "Каким будет результат выполнения кода: print(type((1,)))?",
    options: ["<class 'int'>", "<class 'tuple'>", "<class 'list'>", "Синтаксическая ошибка"],
    correct: 1,
    explanation: "Наличие запятой внутри скобок (1,) создает кортеж (tuple) с одним элементом. Без запятой (1) это было бы просто целое число в скобках."
  },
  {
    id: "py_2",
    category: "python",
    question: "Какая функция используется для получения длины списка в Python?",
    options: ["length()", "size()", "len()", "count()"],
    correct: 2,
    explanation: "Встроенная функция len() используется для получения количества элементов в списках, строках, кортежах, словарях и других коллекциях."
  },
  {
    id: "py_3",
    category: "python",
    question: "Какое значение выведет следующий код: print(2 ** 3)?",
    options: ["6", "8", "9", "5"],
    correct: 1,
    explanation: "Оператор ** в Python используется для возведения в степень. 2 в степени 3 (2 * 2 * 2) равно 8."
  },
  {
    id: "py_4",
    category: "python",
    question: "Каким методом можно добавить элемент в конец списка в Python?",
    options: ["add()", "push()", "insert()", "append()"],
    correct: 3,
    explanation: "Метод append() добавляет элемент в конец списка. Метод insert() позволяет вставить элемент по конкретному индексу."
  },
  {
    id: "py_5",
    category: "python",
    question: "Что произойдет при попытке изменить элемент в кортеже (tuple)?",
    options: [
      "Элемент успешно изменится",
      "Будет вызвано исключение TypeError",
      "Кортеж автоматически преобразуется в список",
      "Элемент удалится"
    ],
    correct: 1,
    explanation: "Кортежи в Python являются неизменяемыми (immutable) структурами данных. Попытка изменить их элементы вызовет TypeError."
  },

  // --- HTML & CSS ---
  {
    id: "html_1",
    category: "html_css",
    question: "Какое свойство CSS используется для изменения цвета текста элемента?",
    options: ["text-color", "color", "font-color", "background-color"],
    correct: 1,
    explanation: "Свойство 'color' задает цвет текста, в то время как 'background-color' определяет цвет заднего фонда элемента."
  },
  {
    id: "html_2",
    category: "html_css",
    question: "Какой тег HTML используется для встраивания скриптов JavaScript?",
    options: ["<js>", "<script>", "<javascript>", "<code-script>"],
    correct: 1,
    explanation: "Тег <script> используется для внедрения или ссылки на исполняемый код JavaScript."
  },
  {
    id: "html_3",
    category: "html_css",
    question: "Каково значение свойства display по умолчанию для тега <span>?",
    options: ["block", "inline-block", "inline", "flex"],
    correct: 2,
    explanation: "Тег <span> является строчным элементом, поэтому его свойство display по умолчанию равно inline."
  },
  {
    id: "html_4",
    category: "html_css",
    question: "В чем разница между border-box и content-box для свойства box-sizing?",
    options: [
      "content-box включает внутренние отступы и границы в общую ширину/высоту элемента",
      "border-box включает внутренние отступы (padding) и границы (border) в общую ширину/высоту элемента",
      "Разницы нет",
      "border-box исключает внешние отступы (margin)"
    ],
    correct: 1,
    explanation: "При box-sizing: border-box ширина и высота элемента включают контент, padding и border. При content-box (значение по умолчанию) padding и border прибавляются поверх заданной ширины/высоты."
  },
  {
    id: "html_5",
    category: "html_css",
    question: "Каким селектором можно выбрать все элементы <p>, находящиеся непосредственно внутри <div> (прямые потомки)?",
    options: ["div p", "div > p", "div + p", "div ~ p"],
    correct: 1,
    explanation: "Селектор дочерних элементов (>) выбирает элементы, являющиеся прямыми потомками первого элемента. Пробел (div p) выбирает всех потомков на любой глубине вложенности."
  }
];

// Экспортируем или делаем доступным глобально
if (typeof module !== 'undefined' && module.exports) {
  module.exports = DEFAULT_QUESTIONS;
} else {
  window.DEFAULT_QUESTIONS = DEFAULT_QUESTIONS;
}
