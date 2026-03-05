// lib/database/models/Setting.js
const { sqlite } = require('../index');

class Setting {
  static async get(key, defaultValue = null) {
    const stmt = sqlite.prepare('SELECT * FROM settings WHERE key = ?');
    const setting = stmt.get(key);
    
    if (!setting) return defaultValue;
    
    switch (setting.type) {
      case 'boolean':
        return setting.value === 'true';
      case 'number':
        return Number(setting.value);
      case 'json':
        try { return JSON.parse(setting.value); } 
        catch { return setting.value; }
      default:
        return setting.value;
    }
  }

  static async set(key, value, type = null, description = null) {
    if (!type) {
      if (typeof value === 'boolean') type = 'boolean';
      else if (typeof value === 'number') type = 'number';
      else if (typeof value === 'object') type = 'json';
      else type = 'string';
    }
    
    let stringValue;
    if (type === 'json') {
      stringValue = JSON.stringify(value);
    } else {
      stringValue = String(value);
    }
    
    const stmt = sqlite.prepare(`
      INSERT OR REPLACE INTO settings (key, value, type, description, updated_at)
      VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
    `);
    
    return stmt.run(key, stringValue, type, description);
  }

  static getAll() {
    const stmt = sqlite.prepare('SELECT * FROM settings ORDER BY key');
    return stmt.all();
  }
}

module.exports = Setting;