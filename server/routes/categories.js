const express = require('express');
const { db } = require('../models/database');
const router = express.Router();

// Get all categories
router.get('/', (req, res) => {
  const query = `
    SELECT c.*, COUNT(t.id) as task_count
    FROM categories c
    LEFT JOIN tasks t ON c.id = t.category_id
    GROUP BY c.id
    ORDER BY c.name
  `;

  db.all(query, [], (err, rows) => {
    if (err) {
      console.error('Error fetching categories:', err);
      return res.status(500).json({ error: 'Failed to fetch categories' });
    }
    res.json(rows);
  });
});

// Get category by ID
router.get('/:id', (req, res) => {
  const { id } = req.params;
  
  const query = `
    SELECT c.*, COUNT(t.id) as task_count
    FROM categories c
    LEFT JOIN tasks t ON c.id = t.category_id
    WHERE c.id = ?
    GROUP BY c.id
  `;

  db.get(query, [id], (err, row) => {
    if (err) {
      console.error('Error fetching category:', err);
      return res.status(500).json({ error: 'Failed to fetch category' });
    }
    if (!row) {
      return res.status(404).json({ error: 'Category not found' });
    }
    res.json(row);
  });
});

// Create new category
router.post('/', (req, res) => {
  const { name, color = '#3B82F6' } = req.body;

  if (!name || name.trim() === '') {
    return res.status(400).json({ error: 'Category name is required' });
  }

  const query = 'INSERT INTO categories (name, color) VALUES (?, ?)';

  db.run(query, [name.trim(), color], function(err) {
    if (err) {
      if (err.message.includes('UNIQUE constraint failed')) {
        return res.status(400).json({ error: 'Category name already exists' });
      }
      console.error('Error creating category:', err);
      return res.status(500).json({ error: 'Failed to create category' });
    }

    // Return the created category
    db.get('SELECT * FROM categories WHERE id = ?', [this.lastID], (err, row) => {
      if (err) {
        console.error('Error fetching created category:', err);
        return res.status(500).json({ error: 'Category created but failed to fetch' });
      }
      res.status(201).json({ ...row, task_count: 0 });
    });
  });
});

// Update category
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { name, color } = req.body;

  if (name !== undefined && name.trim() === '') {
    return res.status(400).json({ error: 'Category name cannot be empty' });
  }

  const updates = [];
  const params = [];

  if (name !== undefined) {
    updates.push('name = ?');
    params.push(name.trim());
  }
  if (color !== undefined) {
    updates.push('color = ?');
    params.push(color);
  }

  if (updates.length === 0) {
    return res.status(400).json({ error: 'No fields to update' });
  }

  params.push(id);
  const query = `UPDATE categories SET ${updates.join(', ')} WHERE id = ?`;

  db.run(query, params, function(err) {
    if (err) {
      if (err.message.includes('UNIQUE constraint failed')) {
        return res.status(400).json({ error: 'Category name already exists' });
      }
      console.error('Error updating category:', err);
      return res.status(500).json({ error: 'Failed to update category' });
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: 'Category not found' });
    }

    // Return the updated category
    const selectQuery = `
      SELECT c.*, COUNT(t.id) as task_count
      FROM categories c
      LEFT JOIN tasks t ON c.id = t.category_id
      WHERE c.id = ?
      GROUP BY c.id
    `;

    db.get(selectQuery, [id], (err, row) => {
      if (err) {
        console.error('Error fetching updated category:', err);
        return res.status(500).json({ error: 'Category updated but failed to fetch' });
      }
      res.json(row);
    });
  });
});

// Delete category
router.delete('/:id', (req, res) => {
  const { id } = req.params;

  // First check if category has tasks
  db.get('SELECT COUNT(*) as count FROM tasks WHERE category_id = ?', [id], (err, row) => {
    if (err) {
      console.error('Error checking category tasks:', err);
      return res.status(500).json({ error: 'Failed to check category tasks' });
    }

    if (row.count > 0) {
      return res.status(400).json({ 
        error: 'Cannot delete category with existing tasks. Please reassign or delete tasks first.' 
      });
    }

    // Delete the category
    db.run('DELETE FROM categories WHERE id = ?', [id], function(err) {
      if (err) {
        console.error('Error deleting category:', err);
        return res.status(500).json({ error: 'Failed to delete category' });
      }

      if (this.changes === 0) {
        return res.status(404).json({ error: 'Category not found' });
      }

      res.json({ message: 'Category deleted successfully' });
    });
  });
});

module.exports = router;