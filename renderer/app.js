
class TodoApp {
  constructor() {
    this.todos = [];
    this.pageTitle = '';
    this.init();
  }

  init() {
    this.loadData();
    this.setupEventListeners();
    this.render();
  }

  setupEventListeners() {
    const newPageBtn = document.querySelector('.btn-new-page');
    const closeBtn = document.querySelector('.btn-close');
    const pageTitleInput = document.querySelector('.page-title');
    const addTodoBtn = document.querySelector('.add-todo-btn');

    // Debug: Log if elements are found
    console.log('Elements found:', {
      newPageBtn: !!newPageBtn,
      closeBtn: !!closeBtn,
      pageTitleInput: !!pageTitleInput,
      addTodoBtn: !!addTodoBtn,
      electronAPI: !!window.electronAPI
    });

    if (newPageBtn && window.electronAPI) {
      newPageBtn.addEventListener('click', () => {
        window.electronAPI.createNewPage();
      });
    }

    if (closeBtn && window.electronAPI) {
      closeBtn.addEventListener('click', () => {
        this.saveData();
        window.electronAPI.closeWindow();
      });
    }

    if (pageTitleInput) {
      pageTitleInput.addEventListener('input', (e) => {
        this.pageTitle = e.target.value;
        this.saveData();
      });
    }

    if (addTodoBtn) {
      addTodoBtn.addEventListener('click', () => {
        console.log('Add Todo button clicked!');
        this.addTodo();
      });
    } else {
      console.error('Add Todo button not found!');
    }

    // Auto-save every 2 seconds
    setInterval(() => this.saveData(), 2000);
  }

  addTodo(text = '', completed = false) {
    const todo = {
      id: Date.now(),
      text: text,
      completed: completed
    };
    this.todos.push(todo);
    this.render();
    this.saveData();

    // Focus on the new todo
    setTimeout(() => {
      const newTodoElement = document.querySelector(`[data-id="${todo.id}"] .todo-text`);
      if (newTodoElement) {
        newTodoElement.focus();
      }
    }, 0);
  }

  deleteTodo(id) {
    this.todos = this.todos.filter(todo => todo.id !== id);
    this.render();
    this.saveData();
  }

  toggleTodo(id) {
    const todo = this.todos.find(t => t.id === id);
    if (todo) {
      todo.completed = !todo.completed;
      this.render();
      this.saveData();
    }
  }

  updateTodoText(id, text) {
    const todo = this.todos.find(t => t.id === id);
    if (todo) {
      todo.text = text;
      this.saveData();
    }
  }

  render() {
    const container = document.getElementById('todosContainer');
    if (!container) {
      console.error('todosContainer not found!');
      return;
    }
    
    container.innerHTML = '';

    this.todos.forEach(todo => {
      const todoElement = document.createElement('div');
      todoElement.className = `todo-item ${todo.completed ? 'completed' : ''}`;
      todoElement.setAttribute('data-id', todo.id);

      todoElement.innerHTML = `
        <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''}>
        <textarea class="todo-text" placeholder="Enter todo..." rows="1">${todo.text}</textarea>
        <button class="todo-delete">×</button>
      `;

      const checkbox = todoElement.querySelector('.todo-checkbox');
      if (checkbox) {
        checkbox.addEventListener('change', () => this.toggleTodo(todo.id));
      }

      const textarea = todoElement.querySelector('.todo-text');
      if (textarea) {
        // Prevent losing focus when typing
        textarea.addEventListener('input', (e) => {
          this.updateTodoText(todo.id, e.target.value);
          this.autoResize(textarea);
        });
        
        // Allow Shift+Enter for new lines, Enter alone adds new todo
        textarea.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            this.addTodo();
          }
        });
        
        // Set initial height
        this.autoResize(textarea);
      }

      const deleteBtn = todoElement.querySelector('.todo-delete');
      if (deleteBtn) {
        deleteBtn.addEventListener('click', () => this.deleteTodo(todo.id));
      }

      container.appendChild(todoElement);
    });
  }

  autoResize(textarea) {
    if (!textarea) return;
    textarea.style.height = 'auto';
    textarea.style.height = textarea.scrollHeight + 'px';
  }

  saveData() {
    const data = {
      pageTitle: this.pageTitle,
      todos: this.todos
    };
    localStorage.setItem('todoData', JSON.stringify(data));
  }

  loadData() {
    try {
      const saved = localStorage.getItem('todoData');
      if (saved) {
        const data = JSON.parse(saved);
        this.pageTitle = data.pageTitle || '';
        this.todos = data.todos || [];
        
        const pageTitleInput = document.querySelector('.page-title');
        if (pageTitleInput) {
          pageTitleInput.value = this.pageTitle;
        }
      }
    } catch (error) {
      console.error('Error loading data:', error);
      this.todos = [];
      this.pageTitle = '';
    }
  }
}

// Initialize the app when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    const app = new TodoApp();
  });
} else {
  const app = new TodoApp();
}
