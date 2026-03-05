// scripts/backup-db.js
const fs = require('fs');
const path = require('path');
const { sqlite, config } = require('../lib/database');
require('dotenv').config();

function backup() {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupFile = path.join(config.backupDir, `murgas-${timestamp}.db`);
  
  console.log(`💾 Creando backup: ${backupFile}`);
  
  // Hacer backup
  sqlite.backup(backupFile);
  
  // Registrar backup
  const stmt = sqlite.prepare(`
    INSERT INTO backups (filename, size, records)
    VALUES (?, ?, ?)
  `);
  
  const stats = fs.statSync(backupFile);
  const recordCount = sqlite.prepare('SELECT COUNT(*) as count FROM readings').get().count;
  
  stmt.run(backupFile, stats.size, recordCount);
  
  console.log(`✅ Backup completado: ${(stats.size / 1024).toFixed(2)} KB, ${recordCount} registros`);
  
  // Limpiar backups antiguos (más de 7 días)
  const oldBackups = fs.readdirSync(config.backupDir)
    .filter(f => f.startsWith('murgas-'))
    .map(f => ({
      name: f,
      path: path.join(config.backupDir, f),
      time: fs.statSync(path.join(config.backupDir, f)).mtime.getTime()
    }))
    .sort((a, b) => b.time - a.time)
    .slice(7); // Mantener solo los 7 más recientes
  
  oldBackups.forEach(file => {
    fs.unlinkSync(file.path);
    console.log(`🗑️  Backup antiguo eliminado: ${file.name}`);
  });
}

// Ejecutar backup si se llama directamente
if (require.main === module) {
  backup();
}

module.exports = backup;