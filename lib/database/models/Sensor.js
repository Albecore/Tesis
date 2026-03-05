// lib/database/models/Sensor.js
const { sqlite } = require('../index');

class Sensor {
  // Registrar sensor
  static registerSensor(data) {
    try {
      const stmt = sqlite.prepare(`
        INSERT OR IGNORE INTO sensors (
          id, name, type, location_lat, location_lng, location_name, battery_level
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
      `);
      
      return stmt.run(
        data.id,
        data.name,
        data.type || 'weather',
        data.location?.lat || 0,
        data.location?.lng || 0,
        data.location?.name || null,
        data.battery || 100
      );
    } catch (error) {
      console.error('Error registrando sensor:', error);
      return null;
    }
  }

  // Buscar sensor por ID
  static findById(id) {
    try {
      const stmt = sqlite.prepare('SELECT * FROM sensors WHERE id = ?');
      return stmt.get(id);
    } catch (error) {
      console.error('Error buscando sensor:', error);
      return null;
    }
  }

  // Obtener todos los sensores
  static getAllSensors() {
    const stmt = sqlite.prepare('SELECT * FROM sensors WHERE active = 1 ORDER BY name');
    return stmt.all();
  }

  // Actualizar última vez visto
  static updateLastSeen(id) {
    const stmt = sqlite.prepare('UPDATE sensors SET last_seen = CURRENT_TIMESTAMP WHERE id = ?');
    return stmt.run(id);
  }

  // Actualizar batería
  static updateBattery(id, level) {
    const stmt = sqlite.prepare('UPDATE sensors SET battery_level = ? WHERE id = ?');
    return stmt.run(level, id);
  }
}

module.exports = Sensor;