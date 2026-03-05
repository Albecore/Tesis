// lib/database/models/Alert.js
const { sqlite } = require('../index');

class Alert {
  static create(data) {
    const stmt = sqlite.prepare(`
      INSERT INTO alerts (
        sensor_id, type, severity, message,
        value, threshold, unit
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    
    const result = stmt.run(
      data.sensor_id,
      data.type,
      data.severity || 'warning',
      data.message,
      data.value,
      data.threshold,
      data.unit || null
    );
    
    return result.lastInsertRowid;
  }

  static findActive() {
    const stmt = sqlite.prepare(`
      SELECT a.*, s.name as sensor_name 
      FROM alerts a
      JOIN sensors s ON a.sensor_id = s.id
      WHERE a.acknowledged = 0 AND a.resolved = 0
      ORDER BY a.created_at DESC
    `);
    return stmt.all();
  }
}

module.exports = Alert;