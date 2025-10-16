const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '../../database/taskflow.db');

// Create database connection
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('📦 Connected to SQLite database');
  }
});

// Initialize database tables
const initializeDatabase = () => {
  return new Promise((resolve, reject) => {
    // Create categories table
    const createCategoriesTable = `
      CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE,
        color TEXT DEFAULT '#3B82F6',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `;

    // Create tasks table
    const createTasksTable = `
      CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT,
        completed BOOLEAN DEFAULT 0,
        priority TEXT DEFAULT 'medium' CHECK(priority IN ('low', 'medium', 'high')),
        category_id INTEGER,
        due_date DATETIME,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (category_id) REFERENCES categories (id) ON DELETE SET NULL
      )
    `;

    // Insert default categories
    const insertDefaultCategories = `
      INSERT OR IGNORE INTO categories (name, color) VALUES 
      ('Personal', '#10B981'),
      ('Work', '#3B82F6'),
      ('Shopping', '#F59E0B'),
      ('Health', '#EF4444'),
      ('Learning', '#8B5CF6')
    `;

    db.serialize(() => {
      db.run(createCategoriesTable, (err) => {
        if (err) {
          console.error('Error creating categories table:', err);
          return reject(err);
        }
      });

      db.run(createTasksTable, (err) => {
        if (err) {
          console.error('Error creating tasks table:', err);
          return reject(err);
        }
      });

      db.run(insertDefaultCategories, (err) => {
        if (err) {
          console.error('Error inserting default categories:', err);
          return reject(err);
        }
        console.log('✅ Database initialized successfully');
        resolve();
      });
    });
  });
};

module.exports = { db, initializeDatabase };