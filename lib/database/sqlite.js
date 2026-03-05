// lib/database/sqlite.js
const Database = require('better-sqlite3');
const path = require('path');

// Ruta de la base de datos
const dbPath = path.join(__dirname, '../../data/murgas.db');

// Crear conexión
const db = new Database(dbPath);

// ============================================
// CREAR TABLAS (MIGRACIONES)
// ============================================
function initializeDatabase() {
  // Tabla de sensores
  db.exec(`
    CREATE TABLE IF NOT EXISTS sensors (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT,
      location_lat REAL,
      location_lng REAL,
      active BOOLEAN DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      last_seen DATETIME
    )
  `);

  // Tabla de alertas
  db.exec(`
    CREATE TABLE IF NOT EXISTS alerts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sensor_id TEXT,
      type TEXT,
      message TEXT,
      value REAL,
      threshold REAL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      acknowledged BOOLEAN DEFAULT 0,
      FOREIGN KEY (sensor_id) REFERENCES sensors(id)
    )
  `);

  // Tabla de configuraciones
  db.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Tabla de usuarios
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE,
      email TEXT UNIQUE,
      role TEXT DEFAULT 'viewer',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  console.log('✅ Base de datos SQLite inicializada');
}

// ============================================
// FUNCIONES PARA SENSORES
// ============================================
function registerSensor(sensorData) {
  const stmt = db.prepare(`
    INSERT OR REPLACE INTO sensors (id, name, type, location_lat, location_lng, last_seen)
    VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
  `);
  
  stmt.run(
    sensorData.id,
    sensorData.name,
    sensorData.type || 'weather',
    sensorData.location?.lat || 0,
    sensorData.location?.lng || 0
  );
  
  return { success: true, id: sensorData.id };
}

function updateSensorLastSeen(sensorId) {
  const stmt = db.prepare(`
    UPDATE sensors SET last_seen = CURRENT_TIMESTAMP WHERE id = ?
  `);
  stmt.run(sensorId);
}

function getAllSensors() {
  const stmt = db.prepare('SELECT * FROM sensors WHERE active = 1');
  return stmt.all();
}

// ============================================
// FUNCIONES PARA ALERTAS
// ============================================
function createAlert(alertData) {
  const stmt = db.prepare(`
    INSERT INTO alerts (sensor_id, type, message, value, threshold)
    VALUES (?, ?, ?, ?, ?)
  `);
  
  const result = stmt.run(
    alertData.sensor_id,
    alertData.type,
    alertData.message,
    alertData.value,
    alertData.threshold
  );
  
  return result.lastInsertRowid;
}

function getActiveAlerts() {
  const stmt = db.prepare(`
    SELECT * FROM alerts 
    WHERE acknowledged = 0 
    ORDER BY created_at DESC
  `);
  return stmt.all();
}

// ============================================
// FUNCIONES PARA CONFIGURACIÓN
// ============================================
function getSetting(key, defaultValue = null) {
  const stmt = db.prepare('SELECT value FROM settings WHERE key = ?');
  const result = stmt.get(key);
  return result ? result.value : defaultValue;
}

function setSetting(key, value) {
  const stmt = db.prepare(`
    INSERT OR REPLACE INTO settings (key, value, updated_at)
    VALUES (?, ?, CURRENT_TIMESTAMP)
  `);
  stmt.run(key, value);
}

// Inicializar
initializeDatabase();

module.exports = {
  db,
  registerSensor,
  updateSensorLastSeen,
  getAllSensors,
  createAlert,
  getActiveAlerts,
  getSetting,
  setSetting
};