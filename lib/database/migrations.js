// lib/database/migrations.js
const { sqlite } = require('./index');

// ============================================
// ESQUEMA COMPLETO DE MURGAS DB
// ============================================
function runMigrations() {
  console.log('🔄 Ejecutando migraciones...');

  // 1. Tabla de sensores
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS sensors (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT DEFAULT 'weather',
      model TEXT,
      firmware TEXT,
      location_lat REAL,
      location_lng REAL,
      location_name TEXT,
      active BOOLEAN DEFAULT 1,
      battery_level REAL,
      signal_strength INTEGER,
      last_seen DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      metadata TEXT,
      UNIQUE(id)
    )
  `);

  // 2. Índices para sensores
  sqlite.exec(`
    CREATE INDEX IF NOT EXISTS idx_sensors_active ON sensors(active);
    CREATE INDEX IF NOT EXISTS idx_sensors_last_seen ON sensors(last_seen);
    CREATE INDEX IF NOT EXISTS idx_sensors_type ON sensors(type);
  `);

  // 3. Tabla de lecturas (cache/local)
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS readings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sensor_id TEXT NOT NULL,
      temperature REAL,
      humidity REAL,
      pressure REAL,
      wind_speed REAL,
      wind_direction TEXT,
      air_quality INTEGER,
      uv_index INTEGER,
      rain_probability INTEGER,
      battery REAL,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (sensor_id) REFERENCES sensors(id) ON DELETE CASCADE
    )
  `);

  // 4. Índices para lecturas
  sqlite.exec(`
    CREATE INDEX IF NOT EXISTS idx_readings_sensor_time ON readings(sensor_id, timestamp);
    CREATE INDEX IF NOT EXISTS idx_readings_timestamp ON readings(timestamp);
  `);

  // 5. Tabla de alertas
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS alerts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sensor_id TEXT NOT NULL,
      type TEXT NOT NULL,
      severity TEXT DEFAULT 'warning',
      message TEXT,
      value REAL,
      threshold REAL,
      unit TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      acknowledged BOOLEAN DEFAULT 0,
      acknowledged_by TEXT,
      acknowledged_at DATETIME,
      resolved BOOLEAN DEFAULT 0,
      resolved_at DATETIME,
      FOREIGN KEY (sensor_id) REFERENCES sensors(id) ON DELETE CASCADE
    )
  `);

  // 6. Índices para alertas
  sqlite.exec(`
    CREATE INDEX IF NOT EXISTS idx_alerts_sensor ON alerts(sensor_id);
    CREATE INDEX IF NOT EXISTS idx_alerts_created ON alerts(created_at);
    CREATE INDEX IF NOT EXISTS idx_alerts_ack ON alerts(acknowledged);
  `);

  // 7. Tabla de configuraciones
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT,
      type TEXT DEFAULT 'string',
      description TEXT,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_by TEXT
    )
  `);

  // 8. Tabla de usuarios
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE,
      password_hash TEXT,
      role TEXT DEFAULT 'viewer',
      active BOOLEAN DEFAULT 1,
      last_login DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      preferences TEXT
    )
  `);

  // 9. Tabla de sesiones
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      user_id INTEGER,
      token TEXT UNIQUE,
      expires_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  // 10. Tabla de logs
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      level TEXT,
      source TEXT,
      message TEXT,
      data TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 11. Tabla de backups
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS backups (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      filename TEXT UNIQUE,
      size INTEGER,
      records INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  console.log('✅ Migraciones completadas');
}

// ============================================
// DATOS INICIALES
// ============================================
function seedInitialData() {
  console.log('🌱 Insertando datos iniciales...');

  // Insertar sensores por defecto
  const insertSensor = sqlite.prepare(`
    INSERT OR IGNORE INTO sensors (id, name, type, location_lat, location_lng, location_name)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const defaultSensors = [
    ['murgas-001', 'Estación Centro', 'weather', 40.4168, -3.7038, 'Madrid Centro'],
    ['murgas-002', 'Estación Norte', 'weather', 40.4268, -3.7138, 'Madrid Norte'],
    ['murgas-003', 'Sensor Móvil', 'mobile', 40.4068, -3.6938, 'Madrid Sur'],
  ];

  defaultSensors.forEach(sensor => insertSensor.run(...sensor));

  // Insertar configuraciones por defecto
  const insertSetting = sqlite.prepare(`
    INSERT OR IGNORE INTO settings (key, value, type, description)
    VALUES (?, ?, ?, ?)
  `);

  const defaultSettings = [
    ['units.temperature', 'celsius', 'string', 'Unidad de temperatura'],
    ['units.wind', 'kmh', 'string', 'Unidad de viento'],
    ['units.pressure', 'hpa', 'string', 'Unidad de presión'],
    ['alerts.enabled', 'true', 'boolean', 'Alertas activadas'],
    ['notifications.sound', 'true', 'boolean', 'Sonidos activados'],
    ['refresh.interval', '30', 'number', 'Intervalo de actualización'],
    ['dark.mode', 'false', 'boolean', 'Modo oscuro'],
  ];

  defaultSettings.forEach(setting => insertSetting.run(...setting));

  console.log('✅ Datos iniciales insertados');
}

// ============================================
// VERIFICAR INTEGRIDAD
// ============================================
function checkIntegrity() {
  console.log('🔍 Verificando integridad de la base de datos...');
  
  const checks = [
    sqlite.pragma('integrity_check'),
    sqlite.pragma('foreign_key_check')
  ];

  const [integrity, foreignKeys] = checks;
  
  if (integrity === 'ok') {
    console.log('✅ Integridad verificada');
  } else {
    console.error('❌ Error de integridad:', integrity);
  }

  if (foreignKeys.length === 0) {
    console.log('✅ Claves foráneas correctas');
  } else {
    console.error('❌ Error en claves foráneas:', foreignKeys);
  }

  return { integrity, foreignKeys };
}

// ============================================
// ESTADÍSTICAS DE LA BD
// ============================================
function getDbStats() {
  const tables = [
    'sensors', 'readings', 'alerts', 'settings', 
    'users', 'sessions', 'logs', 'backups'
  ];
  
  const stats = {};
  
  tables.forEach(table => {
    try {
      const count = sqlite.prepare(`SELECT COUNT(*) as count FROM ${table}`).get();
      stats[table] = count.count;
    } catch (error) {
      stats[table] = 0;
    }
  });
  
  return stats;
}

// Ejecutar migraciones al importar
runMigrations();
seedInitialData();
checkIntegrity();

console.log('📊 Estadísticas:', getDbStats());

module.exports = {
  runMigrations,
  seedInitialData,
  checkIntegrity,
  getDbStats
};