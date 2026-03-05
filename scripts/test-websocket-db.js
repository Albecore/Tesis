// scripts/test-websocket-db.js
const WebSocket = require('ws');
const { sqlite } = require('../lib/database');

console.log(`
╔════════════════════════════════════════╗
║   🧪 MURGAS WEBSOCKET DB TEST v1.0     ║
╚════════════════════════════════════════╝
`);

// Conectar al WebSocket
const ws = new WebSocket('ws://localhost:3001');

ws.on('open', () => {
  console.log('✅ Conectado al servidor WebSocket');
  
  // Suscribirse a comandos
  setTimeout(() => {
    // Pedir histórico
    ws.send(JSON.stringify({
      command: 'get_history',
      sensor: 'murgas1',
      limit: 5
    }));
    
    // Pedir settings
    setTimeout(() => {
      ws.send(JSON.stringify({
        command: 'get_settings'
      }));
    }, 2000);
    
  }, 2000);
});

ws.on('message', (data) => {
  const message = JSON.parse(data);
  console.log(`\n📨 Mensaje recibido:`, message.type);
  
  if (message.type === 'sensor_update') {
    console.log(`   Sensor: ${message.sensor}`);
    console.log(`   Temperatura: ${message.data.temperature}°C`);
    console.log(`   Humedad: ${message.data.humidity}%`);
    console.log(`   Guardado en DB: ${message.db.saved ? '✅' : '❌'}`);
    if (message.db.alertGenerated) {
      console.log(`   ⚠️ Alertas generadas:`, message.db.alerts);
    }
  }
  
  if (message.type === 'history_data') {
    console.log(`\n📊 Histórico de ${message.sensor}:`);
    console.table(message.data);
  }
  
  if (message.type === 'settings_data') {
    console.log(`\n⚙️ Configuración actual:`);
    console.table(message.data);
  }
});

ws.on('error', (error) => {
  console.error('❌ Error:', error.message);
});

ws.on('close', () => {
  console.log('\n🔌 Conexión cerrada');
  
  // Verificar datos en BD
  console.log('\n📊 Verificando base de datos...');
  const readings = sqlite.prepare(`
    SELECT COUNT(*) as count FROM readings
  `).get();
  
  console.log(`Total lecturas en BD: ${readings.count}`);
  
  const alerts = sqlite.prepare(`
    SELECT COUNT(*) as count FROM alerts WHERE acknowledged = 0
  `).get();
  
  console.log(`Alertas activas: ${alerts.count}`);
  
  process.exit(0);
});

// Timeout de 30 segundos
setTimeout(() => {
  console.log('\n⏰ Timeout - cerrando conexión');
  ws.close();
}, 30000);