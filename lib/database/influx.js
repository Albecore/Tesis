// lib/database/influx.js
const { InfluxDB, Point } = require('@influxdata/influxdb-client');

// Configuración - usar InfluxDB Cloud gratis o local
const url = process.env.INFLUX_URL || 'http://localhost:8086';
const token = process.env.INFLUX_TOKEN;
const org = process.env.INFLUX_ORG || 'murgas';
const bucket = process.env.INFLUX_BUCKET || 'sensors';

// Cliente de InfluxDB
const influxDB = new InfluxDB({ url, token });
const writeApi = influxDB.getWriteApi(org, bucket, 'ns');
const queryApi = influxDB.getQueryApi(org);

// ============================================
// GUARDAR LECTURA DE SENSOR
// ============================================
async function saveSensorReading(sensorId, data) {
  try {
    const point = new Point('sensor_reading')
      .tag('sensor_id', sensorId)
      .tag('sensor_name', data.name || sensorId)
      .floatField('temperature', data.temperature)
      .floatField('humidity', data.humidity)
      .floatField('pressure', data.pressure)
      .floatField('wind_speed', data.windSpeed)
      .floatField('air_quality', data.airQuality)
      .intField('battery', data.battery || 100)
      .timestamp(new Date(data.timestamp));
    
    await writeApi.writePoint(point);
    await writeApi.flush();
    
    console.log(`✅ Dato guardado: ${sensorId} - ${data.temperature}°C`);
    return true;
  } catch (error) {
    console.error('❌ Error guardando en InfluxDB:', error);
    return false;
  }
}

// ============================================
// CONSULTAR ÚLTIMAS LECTURAS
// ============================================
async function getLatestReadings(sensorId, limit = 100) {
  const fluxQuery = `
    from(bucket: "${bucket}")
      |> range(start: -24h)
      |> filter(fn: (r) => r._measurement == "sensor_reading")
      ${sensorId ? `|> filter(fn: (r) => r.sensor_id == "${sensorId}")` : ''}
      |> aggregateWindow(every: 1m, fn: mean)
      |> limit(n: ${limit})
  `;
  
  const readings = [];
  
  return new Promise((resolve, reject) => {
    queryApi.queryRows(fluxQuery, {
      next: (row, tableMeta) => {
        const data = tableMeta.toObject(row);
        readings.push(data);
      },
      error: (error) => {
        console.error('Error querying InfluxDB:', error);
        reject(error);
      },
      complete: () => {
        resolve(readings);
      },
    });
  });
}

// ============================================
// CONSULTAR ESTADÍSTICAS
// ============================================
async function getSensorStats(sensorId, hours = 24) {
  const fluxQuery = `
    from(bucket: "${bucket}")
      |> range(start: -${hours}h)
      |> filter(fn: (r) => r._measurement == "sensor_reading")
      |> filter(fn: (r) => r.sensor_id == "${sensorId}")
      |> group(columns: ["sensor_id"])
      |> aggregateWindow(every: ${hours}h, fn: mean)
  `;
  
  // Procesar resultados...
  return {
    avg: {},
    min: {},
    max: {}
  };
}

module.exports = {
  saveSensorReading,
  getLatestReadings,
  getSensorStats
};