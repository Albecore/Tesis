// server.js - VERSIÓN COMPLETA CON BASE DE DATOS
const WebSocket = require('ws');
const http = require('http');
const { processSensorData, getSystemSummary } = require('./lib/database/realtime');
const { registerSensor } = require('./lib/database/models/Sensor');
const Setting = require('./lib/database/models/Setting');

const server = http.createServer((req, res) => {
  // Configurar CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ 
      status: 'online', 
      timestamp: new Date().toISOString(),
      database: 'connected'
    }));
  } 
  else if (req.url === '/stats') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(getSystemSummary()));
  }
  else if (req.url === '/api/sensors') {
    // API endpoint para obtener sensores
    const { getAllSensors } = require('./lib/database/models/Sensor');
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(getAllSensors()));
  }
  else {
    res.writeHead(404);
    res.end();
  }
});

const wss = new WebSocket.Server({ server });
const PORT = process.env.PORT || 3001;

// ============================================
// CONFIGURACIÓN DE SENSORES
// ============================================
const sensors = {
  murgas1: {
    id: 'murgas-001',
    name: 'Estación Centro',
    type: 'weather',
    location: { lat: 40.4168, lng: -3.7038, name: 'Madrid Centro' }
  },
  murgas2: {
    id: 'murgas-002',
    name: 'Estación Norte',
    type: 'weather',
    location: { lat: 40.4268, lng: -3.7138, name: 'Madrid Norte' }
  },
  murgas3: {
    id: 'murgas-003',
    name: 'Sensor Móvil',
    type: 'mobile',
    location: { lat: 40.4068, lng: -3.6938, name: 'Madrid Sur' }
  }
};

// Registrar sensores en BD al iniciar
Object.values(sensors).forEach(sensor => {
  registerSensor({
    id: sensor.id,
    name: sensor.name,
    type: sensor.type,
    location: sensor.location
  });
});

// ============================================
// GENERADOR DE DATOS
// ============================================
function generateSensorData(sensorId) {
  const sensor = sensors[sensorId];
  const baseTemp = 20.0;
  const variation = Math.sin(Date.now() / 10000) * 2;
  const randomNoise = (Math.random() - 0.5) * 0.5;
  
  const directions = ['N', 'NO', 'NE', 'S', 'SO', 'SE', 'E', 'O'];
  const conditions = [
    'Parcialmente Nublado',
    'Despejado', 
    'Nublado',
    'Lluvia Ligera'
  ];

  const temperature = Number((baseTemp + variation + randomNoise).toFixed(1));
  const humidity = Number((65 + Math.sin(Date.now() / 15000) * 15 + (Math.random() - 0.5) * 2).toFixed(1));
  const pressure = Number((1013 + Math.cos(Date.now() / 20000) * 5 + (Math.random() - 0.5)).toFixed(0));
  
  const data = {
    sensorId,
    name: sensor.name,
    timestamp: new Date().toISOString(),
    temperature,
    humidity,
    pressure,
    windSpeed: Number((2.5 + Math.sin(Date.now() / 8000) * 1.5 + (Math.random() - 0.5) * 0.3).toFixed(1)),
    windDirection: directions[Math.floor(Math.random() * directions.length)],
    condition: conditions[Math.floor(Math.random() * conditions.length)],
    airQuality: Math.floor(21 + Math.sin(Date.now() / 30000) * 5 + (Math.random() - 0.5) * 2),
    uvIndex: Math.floor(Math.max(0, Math.min(8, 3 + Math.sin(Date.now() / 3600000) * 3))),
    rainProbability: Number((Math.random() * 30).toFixed(0)),
    battery: Math.floor(80 + Math.sin(Date.now() / 60000) * 10),
    location: sensor.location
  };

  return data;
}

// ============================================
// BROADCAST A TODOS LOS CLIENTES
// ============================================
function broadcastToAll(message) {
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify(message));
    }
  });
}
// ============================================
// REGISTRAR SENSORES EN BASE DE DATOS (FORZADO)
// ============================================
async function ensureSensorsExist() {
  console.log('🔍 Verificando sensores en base de datos...');
  
  const Sensor = require('./lib/database/models/Sensor');
  
  for (const [key, sensor] of Object.entries(sensors)) {
    try {
      // Verificar si existe
      const existing = Sensor.findById(sensor.id);
      
      if (!existing) {
        console.log(`   ➕ Registrando sensor: ${sensor.name}`);
        Sensor.registerSensor({
          id: sensor.id,
          name: sensor.name,
          type: sensor.type,
          location: sensor.location,
          battery: 100
        });
      } else {
        console.log(`   ✅ Sensor ya existe: ${sensor.name}`);
      }
    } catch (error) {
      console.error(`   ❌ Error con sensor ${sensor.id}:`, error.message);
    }
  }
  
  console.log('✅ Verificación de sensores completada');
}

// Llamar a esta función ANTES de iniciar el stream
ensureSensorsExist().then(() => {
  startSensorStream();
});
// ============================================
// INICIAR TRANSMISIÓN DE SENSORES
// ============================================
function startSensorStream() {
  console.log('🟢 Iniciando transmisión de sensores virtuales...');
  
  // Sensor 1 - Cada 3 segundos
  setInterval(async () => {
    const data = generateSensorData('murgas1');
    
    // Guardar en base de datos
    const result = await processSensorData('murgas1', data);
    
    // Broadcast a clientes
    broadcastToAll({
      type: 'sensor_update',
      sensor: 'murgas1',
      data,
      db: result
    });
  }, 3000);

  // Sensor 2 - Cada 5 segundos
  setInterval(async () => {
    const data = generateSensorData('murgas2');
    
    const result = await processSensorData('murgas2', data);
    
    broadcastToAll({
      type: 'sensor_update',
      sensor: 'murgas2',
      data,
      db: result
    });
  }, 5000);

  // Sensor 3 - Cada 2 segundos (móvil)
  setInterval(async () => {
    const data = generateSensorData('murgas3');
    
    // Simular movimiento
    if (data.location) {
      data.location.lat += (Math.random() - 0.5) * 0.001;
      data.location.lng += (Math.random() - 0.5) * 0.001;
    }
    
    const result = await processSensorData('murgas3', data);
    
    broadcastToAll({
      type: 'sensor_update',
      sensor: 'murgas3',
      data,
      db: result
    });
  }, 2000);
}

// ============================================
// WEBSOCKET EVENTOS
// ============================================
wss.on('connection', (ws, req) => {
  const clientId = Math.random().toString(36).substring(7);
  const clientIp = req.socket.remoteAddress;
  
  console.log(`✅ Cliente conectado: ${clientId} (${clientIp})`);
  console.log(`📊 Total clientes: ${wss.clients.size}`);

  // Enviar configuración inicial
  ws.send(JSON.stringify({
    type: 'connection_established',
    clientId,
    timestamp: new Date().toISOString(),
    availableSensors: Object.keys(sensors),
    serverTime: new Date().toISOString(),
    dbStats: getSystemSummary()
  }));

  // Enviar estado actual de todos los sensores
  Object.keys(sensors).forEach(async sensorId => {
    const data = generateSensorData(sensorId);
    
    ws.send(JSON.stringify({
      type: 'sensor_initial',
      sensor: sensorId,
      data,
      timestamp: new Date().toISOString()
    }));
  });

  // Manejar mensajes del cliente
  ws.on('message', async (message) => {
    try {
      const data = JSON.parse(message.toString());
      console.log(`📨 Mensaje de ${clientId}:`, data);

      switch (data.command) {
        case 'get_history':
          const { getLatestForWebSocket } = require('./lib/database/realtime');
          const history = getLatestForWebSocket(data.sensor, data.limit || 24);
          ws.send(JSON.stringify({
            type: 'history_data',
            sensor: data.sensor,
            data: history,
            timestamp: new Date().toISOString()
          }));
          break;
          
        case 'get_settings':
          const settings = await Setting.getAll();
          ws.send(JSON.stringify({
            type: 'settings_data',
            data: settings
          }));
          break;
          
        case 'update_setting':
          if (data.key && data.value !== undefined) {
            await Setting.set(data.key, data.value);
            ws.send(JSON.stringify({
              type: 'setting_updated',
              key: data.key,
              value: data.value
            }));
          }
          break;
          
        case 'ping':
          ws.send(JSON.stringify({
            type: 'pong',
            timestamp: new Date().toISOString()
          }));
          break;
      }
    } catch (error) {
      console.error('❌ Error procesando mensaje:', error);
      ws.send(JSON.stringify({
        type: 'error',
        message: error.message
      }));
    }
  });

  ws.on('close', () => {
    console.log(`❌ Cliente desconectado: ${clientId}`);
    console.log(`📊 Total clientes: ${wss.clients.size}`);
  });

  ws.on('error', (error) => {
    console.error(`⚠️ Error en cliente ${clientId}:`, error);
  });
});

// ============================================
// INICIAR SERVIDOR
// ============================================
server.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════╗
║   🌤️  MURGAS WEBSOCKET SERVER v3.0            ║
╠════════════════════════════════════════════════╣
║   📡 Puerto: ${PORT}                                   ║
║   🟢 Estado: ONLINE                            ║
║   📊 Sensores: 3 activos                       ║
║   🗄️  Base de datos: SQLite + InfluxDB         ║
║   💾 Auto-save: Activado                       ║
║   🔔 Alertas: Configurables                    ║
║   🔄 Stream: cada 2-5 segundos                 ║
╚════════════════════════════════════════════════╝
  `);
  
  startSensorStream();
});

// Manejar cierre graceful
process.on('SIGINT', () => {
  console.log('\n🟡 Cerrando servidor WebSocket...');
  wss.clients.forEach((client) => {
    client.close();
  });
  server.close(() => {
    console.log('🟢 Servidor cerrado correctamente');
    process.exit(0);
  });
});

module.exports = { wss, server };