import React from 'react';
import { Edit3, Trash2, Calendar, Tag, AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { format, isToday, isTomorrow, isPast } from 'date-fns';
import './TaskList.css';

const TaskList = ({ tasks, categories, loading, onEditTask, onUpdateTask, onDeleteTask }) => {
  if (loading) {
    return (
      <div className="task-list-loading">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading tasks...</p>
        </div>
      </div>
    );
  }

  if (tasks.length === 0) {
    return (
      <div className="empty-state">
        <CheckCircle2 size={64} className="empty-icon" />
        <h3>No tasks found</h3>
        <p>Create your first task to get started with TaskFlow!</p>
      </div>
    );
  }

  const handleToggleComplete = async (task) => {
    await onUpdateTask(task.id, { completed: !task.completed });
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'var(--color-danger)';
      case 'medium': return 'var(--color-warning)';
      case 'low': return 'var(--color-secondary)';
      default: return 'var(--color-gray-400)';
    }
  };

  const formatDueDate = (dueDate) => {
    if (!dueDate) return null;
    
    const date = new Date(dueDate);
    const now = new Date();
    
    if (isToday(date)) {
      return { text: 'Today', className: 'due-today' };
    } else if (isTomorrow(date)) {
      return { text: 'Tomorrow', className: 'due-tomorrow' };
    } else if (isPast(date)) {
      return { text: `Overdue (${format(date, 'MMM d')})`, className: 'due-overdue' };
    } else {
      return { text: format(date, 'MMM d, yyyy'), className: 'due-future' };
    }
  };

  const groupedTasks = tasks.reduce((groups, task) => {
    const status = task.completed ? 'completed' : 'pending';
    if (!groups[status]) groups[status] = [];
    groups[status].push(task);
    return groups;
  }, {});

  const renderTaskGroup = (title, tasks, icon) => {
    if (!tasks || tasks.length === 0) return null;

    return (
      <div className="task-group" key={title}>
        <div className="task-group-header">
          {icon}
          <h3>{title}</h3>
          <span className="task-count">{tasks.length}</span>
        </div>
        <div className="task-grid">
          {tasks.map(task => {
            const dueInfo = formatDueDate(task.due_date);
            const category = categories.find(c => c.id === task.category_id);
            
            return (
              <div 
                key={task.id} 
                className={`task-card ${task.completed ? 'completed' : ''} animate-fadeIn`}
              >
                <div className="task-header">
                  <button
                    onClick={() => handleToggleComplete(task)}
                    className={`task-checkbox ${task.completed ? 'checked' : ''}`}
                    title={task.completed ? 'Mark as pending' : 'Mark as completed'}
                  >
                    {task.completed && <CheckCircle2 size={16} />}
                  </button>
                  
                  <div className="task-priority">
                    <div 
                      className="priority-indicator"
                      style={{ backgroundColor: getPriorityColor(task.priority) }}
                      title={`${task.priority} priority`}
                    />
                  </div>
                </div>

                <div className="task-content">
                  <h4 className="task-title">{task.title}</h4>
                  {task.description && (
                    <p className="task-description">{task.description}</p>
                  )}
                  
                  <div className="task-meta">
                    {category && (
                      <div className="task-category">
                        <Tag size={14} />
                        <span 
                          className="category-name"
                          style={{ color: category.color }}
                        >
                          {category.name}
                        </span>
                      </div>
                    )}
                    
                    {dueInfo && (
                      <div className={`task-due-date ${dueInfo.className}`}>
                        {dueInfo.className === 'due-overdue' ? (
                          <AlertCircle size={14} />
                        ) : (
                          <Calendar size={14} />
                        )}
                        <span>{dueInfo.text}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="task-actions">
                  <button
                    onClick={() => onEditTask(task)}
                    className="task-action-btn edit"
                    title="Edit task"
                  >
                    <Edit3 size={16} />
                  </button>
                  <button
                    onClick={() => onDeleteTask(task.id)}
                    className="task-action-btn delete"
                    title="Delete task"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="task-list">
      {renderTaskGroup(
        'Pending Tasks', 
        groupedTasks.pending, 
        <Clock size={20} className="group-icon pending" />
      )}
      {renderTaskGroup(
        'Completed Tasks', 
        groupedTasks.completed, 
        <CheckCircle2 size={20} className="group-icon completed" />
      )}
    </div>
  );
};

export default TaskList;