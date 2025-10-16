import React, { useState, useEffect } from 'react';
import { Moon, Sun, Plus, Search, Filter, BarChart3, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import TaskForm from './components/TaskForm';
import TaskList from './components/TaskList';
import CategoryFilter from './components/CategoryFilter';
import Dashboard from './components/Dashboard';
import { useTasks } from './hooks/useTasks';
import { useCategories } from './hooks/useCategories';
import './styles/App.css';

function App() {
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    return saved ? JSON.parse(saved) : false;
  });
  
  const [activeView, setActiveView] = useState('tasks');
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [editingTask, setEditingTask] = useState(null);

  const { tasks, loading: tasksLoading, createTask, updateTask, deleteTask, refreshTasks } = useTasks();
  const { categories, loading: categoriesLoading } = useCategories();

  // Apply dark mode
  useEffect(() => {
    document.body.classList.toggle('dark', darkMode);
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
  }, [darkMode]);

  // Filter tasks based on search and filters
  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         (task.description && task.description.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = !selectedCategory || task.category_id === parseInt(selectedCategory);
    
    const matchesStatus = filterStatus === 'all' || 
                         (filterStatus === 'completed' && task.completed) ||
                         (filterStatus === 'pending' && !task.completed);
    
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const handleCreateTask = async (taskData) => {
    await createTask(taskData);
    setShowTaskForm(false);
  };

  const handleUpdateTask = async (id, taskData) => {
    await updateTask(id, taskData);
    setEditingTask(null);
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setShowTaskForm(true);
  };

  const handleCloseForm = () => {
    setShowTaskForm(false);
    setEditingTask(null);
  };

  const getTaskStats = () => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = tasks.filter(t => !t.completed).length;
    const overdue = tasks.filter(t => 
      !t.completed && t.due_date && new Date(t.due_date) < new Date()
    ).length;

    return { total, completed, pending, overdue };
  };

  const stats = getTaskStats();

  return (
    <div className="app">
      {/* Header */}
      <header className="app-header">
        <div className="container">
          <div className="header-content">
            <div className="logo-section">
              <div className="logo">
                <CheckCircle2 size={32} className="logo-icon" />
                <h1>TaskFlow</h1>
              </div>
              <p className="tagline">Organize your life, one task at a time</p>
            </div>
            
            <div className="header-actions">
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="icon-button"
                title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                {darkMode ? <Sun size={20} /> : <Moon size={20} />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="app-nav">
        <div className="container">
          <div className="nav-content">
            <div className="nav-tabs">
              <button
                onClick={() => setActiveView('dashboard')}
                className={`nav-tab ${activeView === 'dashboard' ? 'active' : ''}`}
              >
                <BarChart3 size={18} />
                Dashboard
              </button>
              <button
                onClick={() => setActiveView('tasks')}
                className={`nav-tab ${activeView === 'tasks' ? 'active' : ''}`}
              >
                <CheckCircle2 size={18} />
                Tasks ({stats.total})
              </button>
            </div>

            {activeView === 'tasks' && (
              <button
                onClick={() => setShowTaskForm(true)}
                className="btn btn-primary"
              >
                <Plus size={18} />
                Add Task
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Quick Stats Bar */}
      <div className="stats-bar">
        <div className="container">
          <div className="stats-grid">
            <div className="stat-item">
              <div className="stat-icon total">
                <CheckCircle2 size={16} />
              </div>
              <div className="stat-content">
                <span className="stat-label">Total</span>
                <span className="stat-value">{stats.total}</span>
              </div>
            </div>
            <div className="stat-item">
              <div className="stat-icon completed">
                <CheckCircle2 size={16} />
              </div>
              <div className="stat-content">
                <span className="stat-label">Completed</span>
                <span className="stat-value">{stats.completed}</span>
              </div>
            </div>
            <div className="stat-item">
              <div className="stat-icon pending">
                <Clock size={16} />
              </div>
              <div className="stat-content">
                <span className="stat-label">Pending</span>
                <span className="stat-value">{stats.pending}</span>
              </div>
            </div>
            {stats.overdue > 0 && (
              <div className="stat-item">
                <div className="stat-icon overdue">
                  <AlertCircle size={16} />
                </div>
                <div className="stat-content">
                  <span className="stat-label">Overdue</span>
                  <span className="stat-value">{stats.overdue}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="app-main">
        <div className="container">
          {activeView === 'dashboard' ? (
            <Dashboard tasks={tasks} categories={categories} />
          ) : (
            <div className="tasks-view">
              {/* Filters */}
              <div className="filters-section">
                <div className="search-box">
                  <Search size={18} className="search-icon" />
                  <input
                    type="text"
                    placeholder="Search tasks..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="search-input"
                  />
                </div>

                <div className="filter-controls">
                  <CategoryFilter
                    categories={categories}
                    selectedCategory={selectedCategory}
                    onCategoryChange={setSelectedCategory}
                  />
                  
                  <div className="status-filter">
                    <Filter size={16} />
                    <select
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                      className="filter-select"
                    >
                      <option value="all">All Tasks</option>
                      <option value="pending">Pending</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Task List */}
              <TaskList
                tasks={filteredTasks}
                categories={categories}
                loading={tasksLoading}
                onEditTask={handleEditTask}
                onUpdateTask={handleUpdateTask}
                onDeleteTask={deleteTask}
              />
            </div>
          )}
        </div>
      </main>

      {/* Task Form Modal */}
      {showTaskForm && (
        <TaskForm
          task={editingTask}
          categories={categories}
          onSubmit={editingTask ? 
            (taskData) => handleUpdateTask(editingTask.id, taskData) : 
            handleCreateTask
          }
          onClose={handleCloseForm}
        />
      )}
    </div>
  );
}

export default App;