const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const DEFAULT_DB_PATH = path.join(__dirname, 'data', 'school.db');

function ensureDirectory(filePath) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function initDatabase(dbPath = DEFAULT_DB_PATH) {
  ensureDirectory(dbPath);
  const db = new Database(dbPath);

  db.exec(`
    CREATE TABLE IF NOT EXISTS registrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL,
      dob TEXT NOT NULL,
      grade TEXT NOT NULL,
      parent_name TEXT NOT NULL,
      parent_contact TEXT NOT NULL,
      parent_email TEXT NOT NULL,
      password TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `);

  return db;
}

function saveRegistration(data, dbPath = DEFAULT_DB_PATH) {
  const db = initDatabase(dbPath);
  const stmt = db.prepare(`
    INSERT INTO registrations (username, dob, grade, parent_name, parent_contact, parent_email, password)
    VALUES (@username, @dob, @grade, @parent_name, @parent_contact, @parent_email, @password)
  `);

  const result = stmt.run({
    username: data.username,
    dob: data.dob,
    grade: data.grade,
    parent_name: data.parent_name,
    parent_contact: data.parent_contact,
    parent_email: data.parent_email,
    password: data.password
  });

  const row = db.prepare('SELECT * FROM registrations WHERE id = ?').get(result.lastInsertRowid);
  db.close();
  return row;
}

function saveContactMessage(data, dbPath = DEFAULT_DB_PATH) {
  const db = initDatabase(dbPath);
  const stmt = db.prepare(`
    INSERT INTO contact_messages (name, email, subject, message)
    VALUES (@name, @email, @subject, @message)
  `);

  const result = stmt.run({
    name: data.name,
    email: data.email,
    subject: data.subject,
    message: data.message
  });

  const row = db.prepare('SELECT * FROM contact_messages WHERE id = ?').get(result.lastInsertRowid);
  db.close();
  return row;
}

module.exports = {
  DEFAULT_DB_PATH,
  initDatabase,
  saveRegistration,
  saveContactMessage
};
