// scripts/init-db.js
const path = require('path');
const fs = require('fs');
const { sqlite } = require('../lib/database');
const { runMigrations, seedInitialData, getDbStats } = require('../lib/database/migrations');
require('dotenv').config();

console.log(`
╔════════════════════════════════════════╗
║   🗄️  MURGAS DB INITIALIZATION v1.0    ║
╚════════════════════════════════════════╝
`);

// Verificar directorio de datos
const dataDir = path.join(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
  console.log(`📁 Creado directorio: ${dataDir}`);
}

// Ejecutar migraciones
console.log('\n🔄 Ejecutando migraciones...');
runMigrations();

// Insertar datos iniciales
console.log('\n🌱 Insertando datos iniciales...');
seedInitialData();

// Verificar integridad
console.log('\n🔍 Verificando integridad...');
const integrity = sqlite.pragma('integrity_check');
console.log(`Integridad: ${integrity}`);

// Mostrar estadísticas
console.log('\n📊 Estadísticas:');
const stats = getDbStats();
Object.entries(stats).forEach(([table, count]) => {
  console.log(`  ${table.padEnd(10)}: ${count} registros`);
});

// Mostrar ubicación de la BD
console.log(`\n📁 Base de datos: ${path.join(dataDir, 'murgas.db')}`);

console.log('\n✅ Inicialización completada!\n');