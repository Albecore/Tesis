// lib/database/realtime.js
const Sensor = require('./models/Sensor');
const Reading = require('./models/Reading');
const Alert = require('./models/Alert');
const Setting = require('./models/Setting');

async function processSensorData(sensorId, data) {
  console.log(`📡 Procesando datos de ${sensorId}...`);
  
  const results = {
    saved: false,
    alertGenerated: false,
    alerts: []
  };

  try {
    // Verificar que el sensor existe
    const sensor = Sensor.findById(sensorId);
    if (!sensor) {
      console.error(`❌ Sensor ${sensorId} no encontrado en BD - registrando...`);
      // Intentar registrar automáticamente
      Sensor.registerSensor({
        id: sensorId,
        name: data.name || sensorId,
        type: 'weather',
        location: data.location || { lat: 0, lng: 0 },
        battery: data.battery || 100
      });
    }
    
    // Guardar lectura
    const readingResult = await Reading.save(sensorId, {
      temperature: data.temperature,
      humidity: data.humidity,
      pressure: data.pressure,
      windSpeed: data.windSpeed,
      windDirection: data.windDirection,
      airQuality: data.airQuality,
      uvIndex: data.uvIndex,
      rainProbability: data.rainProbability,
      battery: data.battery,
      timestamp: data.timestamp
    });
    
    if (readingResult.success) {
      results.saved = true;
      
      // Actualizar sensor
      Sensor.updateLastSeen(sensorId);
      if (data.battery) {
        Sensor.updateBattery(sensorId, data.battery);
      }
    }

    return results;

  } catch (error) {
    console.error(`❌ Error procesando datos de ${sensorId}:`, error.message);
    return results; // Devolver resultados aunque haya error
  }
}

function getSystemSummary() {
  return {
    timestamp: new Date().toISOString(),
    status: 'online'
  };
}

module.exports = {
  processSensorData,
  getSystemSummary
};
