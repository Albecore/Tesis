// scripts/check-db.js
const { sqlite } = require('../lib/database');

console.log(`
╔════════════════════════════════════════╗
║   🔍 MURGAS DB CHECK v1.0              ║
╚════════════════════════════════════════╝
`);

// Verificar conexión
console.log('📡 Verificando conexión a BD...');
try {
  const result = sqlite.prepare('SELECT 1').get();
  console.log('✅ Conexión OK\n');
} catch (error) {
  console.error('❌ Error de conexión:', error.message);
  process.exit(1);
}

// Verificar tablas
console.log('📋 VERIFICANDO TABLAS:');
const tables = ['sensors', 'readings', 'alerts', 'settings', 'users', 'logs', 'backups'];

tables.forEach(table => {
  try {
    const count = sqlite.prepare(`SELECT COUNT(*) as count FROM ${table}`).get();
    console.log(`   📊 ${table.padEnd(10)}: ${count.count} registros`);
  } catch (error) {
    console.log(`   ❌ ${table.padEnd(10)}: no existe o error`);
  }
});

// Verificar sensores
console.log('\n📋 SENSORES REGISTRADOS:');
try {
  const sensors = sqlite.prepare(`
    SELECT id, name, type, battery_level, last_seen 
    FROM sensors 
    ORDER BY name
  `).all();
  
  if (sensors.length === 0) {
    console.log('   ⚠️ No hay sensores registrados');
  } else {
    sensors.forEach(s => {
      const lastSeen = s.last_seen ? new Date(s.last_seen).toLocaleString() : 'nunca';
      console.log(`   • ${s.id}: ${s.name} (${s.type}) - Batería: ${s.battery_level || '?'}% - Último: ${lastSeen}`);
    });
  }
} catch (error) {
  console.log('   ❌ Error leyendo sensores:', error.message);
}

// Verificar lecturas recientes
console.log('\n📈 ÚLTIMAS 5 LECTURAS:');
try {
  const readings = sqlite.prepare(`
    SELECT r.temperature, r.humidity, r.timestamp, s.name as sensor_name
    FROM readings r
    JOIN sensors s ON r.sensor_id = s.id
    ORDER BY r.timestamp DESC 
    LIMIT 5
  `).all();

  if (readings.length === 0) {
    console.log('   ⚠️ No hay lecturas');
  } else {
    readings.forEach((r, i) => {
      const time = new Date(r.timestamp).toLocaleTimeString();
      console.log(`   ${i+1}. ${r.sensor_name}: ${r.temperature}°C, ${r.humidity}% humedad (${time})`);
    });
  }
} catch (error) {
  console.log('   ❌ Error leyendo lecturas:', error.message);
}

// Verificar alertas activas
console.log('\n🔔 ALERTAS ACTIVAS:');
try {
  const alerts = sqlite.prepare(`
    SELECT a.*, s.name as sensor_name
    FROM alerts a
    JOIN sensors s ON a.sensor_id = s.id
    WHERE a.acknowledged = 0
    ORDER BY a.created_at DESC
    LIMIT 5
  `).all();

  if (alerts.length === 0) {
    console.log('   ✅ No hay alertas activas');
  } else {
    alerts.forEach(a => {
      console.log(`   • ${a.sensor_name}: ${a.message} (${a.created_at})`);
    });
  }
} catch (error) {
  console.log('   ❌ Error leyendo alertas:', error.message);
}

// Verificar configuración
console.log('\n⚙️ CONFIGURACIÓN:');
try {
  const settings = sqlite.prepare('SELECT key, value FROM settings LIMIT 5').all();
  settings.forEach(s => {
    console.log(`   • ${s.key}: ${s.value}`);
  });
} catch (error) {
  console.log('   ❌ Error leyendo configuración:', error.message);
}

// Estadísticas generales
console.log('\n📊 ESTADÍSTICAS GENERALES:');
try {
  const stats = {
    totalSensors: sqlite.prepare('SELECT COUNT(*) as count FROM sensors').get().count,
    totalReadings: sqlite.prepare('SELECT COUNT(*) as count FROM readings').get().count,
    todayReadings: sqlite.prepare(`
      SELECT COUNT(*) as count FROM readings 
      WHERE date(timestamp) = date('now')
    `).get().count,
    activeAlerts: sqlite.prepare(`
      SELECT COUNT(*) as count FROM alerts 
      WHERE acknowledged = 0
    `).get().count
  };
  
  console.log(`   • Sensores totales: ${stats.totalSensors}`);
  console.log(`   • Lecturas totales: ${stats.totalReadings}`);
  console.log(`   • Lecturas hoy: ${stats.todayReadings}`);
  console.log(`   • Alertas activas: ${stats.activeAlerts}`);
  
} catch (error) {
  console.log('   ❌ Error calculando estadísticas:', error.message);
}

console.log('\n✅ Verificación completada\n');