const express = require('express');
const { db } = require('../models/database');
const router = express.Router();

// Get all tasks with optional filtering
router.get('/', (req, res) => {
  const { category, completed, priority, search } = req.query;
  
  let query = `
    SELECT t.*, c.name as category_name, c.color as category_color
    FROM tasks t
    LEFT JOIN categories c ON t.category_id = c.id
    WHERE 1=1
  `;
  
  const params = [];

  if (category) {
    query += ' AND t.category_id = ?';
    params.push(category);
  }

  if (completed !== undefined) {
    query += ' AND t.completed = ?';
    params.push(completed === 'true' ? 1 : 0);
  }

  if (priority) {
    query += ' AND t.priority = ?';
    params.push(priority);
  }

  if (search) {
    query += ' AND (t.title LIKE ? OR t.description LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }

  query += ' ORDER BY t.created_at DESC';

  db.all(query, params, (err, rows) => {
    if (err) {
      console.error('Error fetching tasks:', err);
      return res.status(500).json({ error: 'Failed to fetch tasks' });
    }
    res.json(rows);
  });
});

// Get task by ID
router.get('/:id', (req, res) => {
  const { id } = req.params;
  
  const query = `
    SELECT t.*, c.name as category_name, c.color as category_color
    FROM tasks t
    LEFT JOIN categories c ON t.category_id = c.id
    WHERE t.id = ?
  `;

  db.get(query, [id], (err, row) => {
    if (err) {
      console.error('Error fetching task:', err);
      return res.status(500).json({ error: 'Failed to fetch task' });
    }
    if (!row) {
      return res.status(404).json({ error: 'Task not found' });
    }
    res.json(row);
  });
});

// Create new task
router.post('/', (req, res) => {
  const { title, description, priority = 'medium', category_id, due_date } = req.body;

  if (!title || title.trim() === '') {
    return res.status(400).json({ error: 'Title is required' });
  }

  const query = `
    INSERT INTO tasks (title, description, priority, category_id, due_date)
    VALUES (?, ?, ?, ?, ?)
  `;

  db.run(query, [title.trim(), description, priority, category_id, due_date], function(err) {
    if (err) {
      console.error('Error creating task:', err);
      return res.status(500).json({ error: 'Failed to create task' });
    }

    // Return the created task
    const selectQuery = `
      SELECT t.*, c.name as category_name, c.color as category_color
      FROM tasks t
      LEFT JOIN categories c ON t.category_id = c.id
      WHERE t.id = ?
    `;

    db.get(selectQuery, [this.lastID], (err, row) => {
      if (err) {
        console.error('Error fetching created task:', err);
        return res.status(500).json({ error: 'Task created but failed to fetch' });
      }
      res.status(201).json(row);
    });
  });
});

// Update task
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { title, description, completed, priority, category_id, due_date } = req.body;

  if (title !== undefined && title.trim() === '') {
    return res.status(400).json({ error: 'Title cannot be empty' });
  }

  const updates = [];
  const params = [];

  if (title !== undefined) {
    updates.push('title = ?');
    params.push(title.trim());
  }
  if (description !== undefined) {
    updates.push('description = ?');
    params.push(description);
  }
  if (completed !== undefined) {
    updates.push('completed = ?');
    params.push(completed ? 1 : 0);
  }
  if (priority !== undefined) {
    updates.push('priority = ?');
    params.push(priority);
  }
  if (category_id !== undefined) {
    updates.push('category_id = ?');
    params.push(category_id);
  }
  if (due_date !== undefined) {
    updates.push('due_date = ?');
    params.push(due_date);
  }

  if (updates.length === 0) {
    return res.status(400).json({ error: 'No fields to update' });
  }

  updates.push('updated_at = CURRENT_TIMESTAMP');
  params.push(id);

  const query = `UPDATE tasks SET ${updates.join(', ')} WHERE id = ?`;

  db.run(query, params, function(err) {
    if (err) {
      console.error('Error updating task:', err);
      return res.status(500).json({ error: 'Failed to update task' });
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // Return the updated task
    const selectQuery = `
      SELECT t.*, c.name as category_name, c.color as category_color
      FROM tasks t
      LEFT JOIN categories c ON t.category_id = c.id
      WHERE t.id = ?
    `;

    db.get(selectQuery, [id], (err, row) => {
      if (err) {
        console.error('Error fetching updated task:', err);
        return res.status(500).json({ error: 'Task updated but failed to fetch' });
      }
      res.json(row);
    });
  });
});

// Delete task
router.delete('/:id', (req, res) => {
  const { id } = req.params;

  db.run('DELETE FROM tasks WHERE id = ?', [id], function(err) {
    if (err) {
      console.error('Error deleting task:', err);
      return res.status(500).json({ error: 'Failed to delete task' });
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    res.json({ message: 'Task deleted successfully' });
  });
});

// Get task statistics
router.get('/stats/overview', (req, res) => {
  const queries = [
    'SELECT COUNT(*) as total FROM tasks',
    'SELECT COUNT(*) as completed FROM tasks WHERE completed = 1',
    'SELECT COUNT(*) as pending FROM tasks WHERE completed = 0',
    'SELECT priority, COUNT(*) as count FROM tasks WHERE completed = 0 GROUP BY priority'
  ];

  Promise.all(queries.map(query => {
    return new Promise((resolve, reject) => {
      if (query.includes('GROUP BY')) {
        db.all(query, [], (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        });
      } else {
        db.get(query, [], (err, row) => {
          if (err) reject(err);
          else resolve(row);
        });
      }
    });
  }))
  .then(([total, completed, pending, priorityStats]) => {
    res.json({
      total: total.total,
      completed: completed.completed,
      pending: pending.pending,
      priorityBreakdown: priorityStats
    });
  })
  .catch(err => {
    console.error('Error fetching stats:', err);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  });
});

module.exports = router;