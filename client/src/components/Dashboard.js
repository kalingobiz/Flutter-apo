import React from 'react';
import { CheckCircle2, Clock, AlertCircle, TrendingUp, Calendar, Tag } from 'lucide-react';
import { format, isToday, isTomorrow, isPast, startOfWeek, endOfWeek, isWithinInterval } from 'date-fns';
import './Dashboard.css';

const Dashboard = ({ tasks, categories }) => {
  const getTaskStats = () => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = tasks.filter(t => !t.completed).length;
    const overdue = tasks.filter(t => 
      !t.completed && t.due_date && isPast(new Date(t.due_date))
    ).length;
    
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    return { total, completed, pending, overdue, completionRate };
  };

  const getPriorityStats = () => {
    const pendingTasks = tasks.filter(t => !t.completed);
    return {
      high: pendingTasks.filter(t => t.priority === 'high').length,
      medium: pendingTasks.filter(t => t.priority === 'medium').length,
      low: pendingTasks.filter(t => t.priority === 'low').length
    };
  };

  const getUpcomingTasks = () => {
    const now = new Date();
    const weekStart = startOfWeek(now);
    const weekEnd = endOfWeek(now);
    
    return tasks
      .filter(t => !t.completed && t.due_date)
      .filter(t => {
        const dueDate = new Date(t.due_date);
        return isWithinInterval(dueDate, { start: now, end: weekEnd });
      })
      .sort((a, b) => new Date(a.due_date) - new Date(b.due_date))
      .slice(0, 5);
  };

  const getCategoryStats = () => {
    return categories.map(category => {
      const categoryTasks = tasks.filter(t => t.category_id === category.id);
      const completed = categoryTasks.filter(t => t.completed).length;
      const total = categoryTasks.length;
      const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
      
      return {
        ...category,
        total,
        completed,
        pending: total - completed,
        completionRate
      };
    }).filter(c => c.total > 0);
  };

  const formatDueDate = (dueDate) => {
    const date = new Date(dueDate);
    
    if (isToday(date)) {
      return { text: 'Today', className: 'due-today' };
    } else if (isTomorrow(date)) {
      return { text: 'Tomorrow', className: 'due-tomorrow' };
    } else if (isPast(date)) {
      return { text: 'Overdue', className: 'due-overdue' };
    } else {
      return { text: format(date, 'MMM d'), className: 'due-future' };
    }
  };

  const stats = getTaskStats();
  const priorityStats = getPriorityStats();
  const upcomingTasks = getUpcomingTasks();
  const categoryStats = getCategoryStats();

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2>Dashboard Overview</h2>
        <p>Track your productivity and manage your tasks efficiently</p>
      </div>

      {/* Main Stats */}
      <div className="stats-section">
        <div className="stat-card primary">
          <div className="stat-icon">
            <CheckCircle2 size={24} />
          </div>
          <div className="stat-content">
            <h3>Total Tasks</h3>
            <div className="stat-number">{stats.total}</div>
            <div className="stat-subtitle">
              {stats.completionRate}% completion rate
            </div>
          </div>
        </div>

        <div className="stat-card success">
          <div className="stat-icon">
            <CheckCircle2 size={24} />
          </div>
          <div className="stat-content">
            <h3>Completed</h3>
            <div className="stat-number">{stats.completed}</div>
            <div className="stat-subtitle">Tasks finished</div>
          </div>
        </div>

        <div className="stat-card warning">
          <div className="stat-icon">
            <Clock size={24} />
          </div>
          <div className="stat-content">
            <h3>Pending</h3>
            <div className="stat-number">{stats.pending}</div>
            <div className="stat-subtitle">Tasks remaining</div>
          </div>
        </div>

        {stats.overdue > 0 && (
          <div className="stat-card danger">
            <div className="stat-icon">
              <AlertCircle size={24} />
            </div>
            <div className="stat-content">
              <h3>Overdue</h3>
              <div className="stat-number">{stats.overdue}</div>
              <div className="stat-subtitle">Need attention</div>
            </div>
          </div>
        )}
      </div>

      <div className="dashboard-grid">
        {/* Priority Breakdown */}
        <div className="dashboard-card">
          <div className="card-header">
            <TrendingUp size={20} />
            <h3>Priority Breakdown</h3>
          </div>
          <div className="priority-stats">
            <div className="priority-item high">
              <div className="priority-indicator"></div>
              <span className="priority-label">High Priority</span>
              <span className="priority-count">{priorityStats.high}</span>
            </div>
            <div className="priority-item medium">
              <div className="priority-indicator"></div>
              <span className="priority-label">Medium Priority</span>
              <span className="priority-count">{priorityStats.medium}</span>
            </div>
            <div className="priority-item low">
              <div className="priority-indicator"></div>
              <span className="priority-label">Low Priority</span>
              <span className="priority-count">{priorityStats.low}</span>
            </div>
          </div>
        </div>

        {/* Upcoming Tasks */}
        <div className="dashboard-card">
          <div className="card-header">
            <Calendar size={20} />
            <h3>Upcoming Tasks</h3>
          </div>
          <div className="upcoming-tasks">
            {upcomingTasks.length > 0 ? (
              upcomingTasks.map(task => {
                const dueInfo = formatDueDate(task.due_date);
                const category = categories.find(c => c.id === task.category_id);
                
                return (
                  <div key={task.id} className="upcoming-task">
                    <div className="task-info">
                      <div className="task-title">{task.title}</div>
                      {category && (
                        <div className="task-category" style={{ color: category.color }}>
                          {category.name}
                        </div>
                      )}
                    </div>
                    <div className={`task-due ${dueInfo.className}`}>
                      {dueInfo.text}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="empty-upcoming">
                <Calendar size={32} className="empty-icon" />
                <p>No upcoming tasks this week</p>
              </div>
            )}
          </div>
        </div>

        {/* Category Performance */}
        <div className="dashboard-card category-performance">
          <div className="card-header">
            <Tag size={20} />
            <h3>Category Performance</h3>
          </div>
          <div className="category-stats">
            {categoryStats.length > 0 ? (
              categoryStats.map(category => (
                <div key={category.id} className="category-item">
                  <div className="category-info">
                    <div 
                      className="category-color"
                      style={{ backgroundColor: category.color }}
                    ></div>
                    <div className="category-details">
                      <div className="category-name">{category.name}</div>
                      <div className="category-numbers">
                        {category.completed}/{category.total} tasks
                      </div>
                    </div>
                  </div>
                  <div className="category-progress">
                    <div className="progress-bar">
                      <div 
                        className="progress-fill"
                        style={{ 
                          width: `${category.completionRate}%`,
                          backgroundColor: category.color 
                        }}
                      ></div>
                    </div>
                    <span className="progress-text">{category.completionRate}%</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="empty-categories">
                <Tag size={32} className="empty-icon" />
                <p>No categorized tasks yet</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;