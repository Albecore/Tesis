// lib/database/models/Reading.js
const { sqlite } = require('../index');

class Reading {
  static async save(sensorId, data) {
    try {
      // Primero verificar que el sensor existe
      const sensorCheck = sqlite.prepare('SELECT id FROM sensors WHERE id = ?').get(sensorId);
      
      if (!sensorCheck) {
        console.error(`❌ El sensor ${sensorId} no existe en la base de datos`);
        return { success: false, error: 'Sensor not found' };
      }
      
      const stmt = sqlite.prepare(`
        INSERT INTO readings (
          sensor_id, temperature, humidity, pressure,
          wind_speed, wind_direction, air_quality,
          uv_index, rain_probability, battery, timestamp
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      const result = stmt.run(
        sensorId,
        data.temperature || null,
        data.humidity || null,
        data.pressure || null,
        data.windSpeed || null,
        data.windDirection || null,
        data.airQuality || null,
        data.uvIndex || null,
        data.rainProbability || null,
        data.battery || null,
        data.timestamp || new Date().toISOString()
      );
      
      return { success: true, result };
      
    } catch (error) {
      console.error(`❌ Error guardando lectura para ${sensorId}:`, error.message);
      throw error;
    }
  }

  static findBySensor(sensorId, limit = 100) {
    const stmt = sqlite.prepare(`
      SELECT * FROM readings 
      WHERE sensor_id = ? 
      ORDER BY timestamp DESC 
      LIMIT ?
    `);
    return stmt.all(sensorId, limit);
  }
  
  static getLatest(sensorId) {
    const stmt = sqlite.prepare(`
      SELECT * FROM readings 
      WHERE sensor_id = ? 
      ORDER BY timestamp DESC 
      LIMIT 1
    `);
    return stmt.get(sensorId);
  }
}

module.exports = Reading;

module.exports = Reading;