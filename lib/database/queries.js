// lib/database/queries.js
const { sqlite } = require('./index');

// ============================================
// CONSULTAS PARA EL DASHBOARD
// ============================================
const queries = {
  // Últimas lecturas de todos los sensores
  getLatestReadings: () => {
    return sqlite.prepare(`
      SELECT r.*, s.name as sensor_name, s.location_name
      FROM readings r
      INNER JOIN (
        SELECT sensor_id, MAX(timestamp) as max_timestamp
        FROM readings
        GROUP BY sensor_id
      ) latest ON r.sensor_id = latest.sensor_id AND r.timestamp = latest.max_timestamp
      JOIN sensors s ON r.sensor_id = s.id
      ORDER BY s.name
    `).all();
  },

  // Promedios diarios
  getDailyAverages: (sensorId, days = 7) => {
    return sqlite.prepare(`
      SELECT 
        date(timestamp) as date,
        AVG(temperature) as avg_temp,
        AVG(humidity) as avg_humidity,
        AVG(pressure) as avg_pressure,
        MAX(temperature) as max_temp,
        MIN(temperature) as min_temp
      FROM readings
      WHERE sensor_id = ? 
        AND timestamp > datetime('now', '-' || ? || ' days')
      GROUP BY date(timestamp)
      ORDER BY date DESC
    `).all(sensorId, days);
  },

  // Resumen de sensores
  getSensorsSummary: () => {
    return sqlite.prepare(`
      SELECT 
        s.*,
        COUNT(r.id) as total_readings,
        MAX(r.timestamp) as last_reading,
        AVG(r.temperature) as avg_temperature,
        CASE 
          WHEN s.last_seen > datetime('now', '-5 minutes') THEN 'online'
          WHEN s.last_seen > datetime('now', '-1 hour') THEN 'recent'
          ELSE 'offline'
        END as status
      FROM sensors s
      LEFT JOIN readings r ON s.id = r.sensor_id
      GROUP BY s.id
      ORDER BY status, s.name
    `).all();
  },

  // Alertas recientes
  getRecentAlerts: (limit = 10) => {
    return sqlite.prepare(`
      SELECT a.*, s.name as sensor_name
      FROM alerts a
      JOIN sensors s ON a.sensor_id = s.id
      ORDER BY a.created_at DESC
      LIMIT ?
    `).all(limit);
  },

  // Estadísticas de temperatura
  getTemperatureStats: (hours = 24) => {
    return sqlite.prepare(`
      SELECT 
        sensor_id,
        AVG(temperature) as avg_temp,
        MAX(temperature) as max_temp,
        MIN(temperature) as min_temp,
        COUNT(*) as samples
      FROM readings
      WHERE timestamp > datetime('now', '-' || ? || ' hours')
      GROUP BY sensor_id
    `).all(hours);
  }
};

module.exports = queries;