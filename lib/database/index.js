// lib/database/index.js
const { InfluxDB } = require('@influxdata/influxdb-client');
const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

// ============================================
// CONFIGURACIÓN DE RUTAS
// ============================================
const DATA_DIR = path.join(process.cwd(), 'data');
const BACKUP_DIR = path.join(DATA_DIR, 'backups');
const SQLITE_PATH = process.env.SQLITE_PATH || path.join(DATA_DIR, 'murgas.db');

// Crear directorios si no existen
[DATA_DIR, BACKUP_DIR].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    console.log(`📁 Directorio creado: ${dir}`);
  }
});

// ============================================
// INFLUXDB CONNECTION
// ============================================
let influxDB = null;
let writeApi = null;
let queryApi = null;

try {
  if (process.env.ENABLE_HISTORICAL_DATA === 'true') {
    const influxUrl = process.env.INFLUX_URL;
    const influxToken = process.env.INFLUX_TOKEN;
    const influxOrg = process.env.INFLUX_ORG;
    const influxBucket = process.env.INFLUX_BUCKET;

    if (influxUrl && influxToken) {
      influxDB = new InfluxDB({ url: influxUrl, token: influxToken });
      writeApi = influxDB.getWriteApi(influxOrg, influxBucket, 'ns');
      queryApi = influxDB.getQueryApi(influxOrg);
      console.log('✅ InfluxDB conectado correctamente');
    } else {
      console.log('⚠️ InfluxDB no configurado, usando solo SQLite');
    }
  }
} catch (error) {
  console.error('❌ Error conectando a InfluxDB:', error.message);
}

// ============================================
// SQLITE CONNECTION
// ============================================
let sqlite = null;

try {
  sqlite = new Database(SQLITE_PATH, {
    verbose: process.env.NODE_ENV === 'development' ? console.log : null,
    timeout: parseInt(process.env.SQLITE_TIMEOUT) || 5000
  });

  // Habilitar foreign keys y WAL mode
  sqlite.pragma('foreign_keys = ON');
  sqlite.pragma('journal_mode = WAL');
  sqlite.pragma('synchronous = NORMAL');
  
  console.log(`✅ SQLite conectado: ${SQLITE_PATH}`);
} catch (error) {
  console.error('❌ Error conectando a SQLite:', error.message);
  process.exit(1);
}

// ============================================
// EXPORTAR CONFIGURACIÓN
// ============================================
module.exports = {
  // Conexiones
  sqlite,
  influxDB,
  writeApi,
  queryApi,
  
  // Configuración
  config: {
    dataDir: DATA_DIR,
    backupDir: BACKUP_DIR,
    sqlitePath: SQLITE_PATH,
    enableHistorical: process.env.ENABLE_HISTORICAL_DATA === 'true',
    enableAlerts: process.env.ENABLE_ALERTS === 'true',
    sensorCount: parseInt(process.env.SENSOR_COUNT) || 3,
    updateInterval: {
      min: parseInt(process.env.SENSOR_UPDATE_INTERVAL_MIN) || 2000,
      max: parseInt(process.env.SENSOR_UPDATE_INTERVAL_MAX) || 5000
    },
    thresholds: {
      temperature: {
        min: parseFloat(process.env.ALERT_TEMP_MIN) || 5,
        max: parseFloat(process.env.ALERT_TEMP_MAX) || 30
      },
      humidity: {
        min: parseFloat(process.env.ALERT_HUMIDITY_MIN) || 20,
        max: parseFloat(process.env.ALERT_HUMIDITY_MAX) || 90
      },
      pressure: {
        min: parseFloat(process.env.ALERT_PRESSURE_MIN) || 980,
        max: parseFloat(process.env.ALERT_PRESSURE_MAX) || 1050
      },
      battery: parseFloat(process.env.ALERT_BATTERY_MIN) || 20
    }
  }
};