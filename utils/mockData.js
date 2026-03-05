// Datos simulados para los sensores - listos para conectar con API real
export const mockWeatherData = {
  current: {
    temp: 20.0,
    condition: 'Parcialmente Nublado',
    maxTemp: 24.0,
    minTemp: 8.0,
  },
  airQuality: {
    index: 21,
    status: 'Bueno',
    description: 'Calidad del aire satisfactoria',
  },
  hourly: [
    { time: 'Ahora', temp: 15, windDir: 'N', windSpeed: 1.9, rotation: 0 },
    { time: '12:00', temp: 18, windDir: 'N', windSpeed: 2.3, rotation: 0 },
    { time: '15:00', temp: 19, windDir: 'NO', windSpeed: 2.5, rotation: -45 },
  ],
  sunTimes: {
    sunrise: '07:09',
    sunset: '18:19',
  },
  fiveDay: [
    { day: 'Hoy', condition: 'Nublado', max: 20, min: 8 },
    { day: 'Mañana', condition: 'Despejado', max: 24, min: 9 },
    { day: 'Jue.', condition: 'Lluvia', max: 24, min: 13 },
    { day: 'Vie.', condition: 'Parc. nublado', max: 22, min: 11 },
    { day: 'Sáb.', condition: 'Despejado', max: 25, min: 12 },
  ],
  details: {
    humidity: 93,
    feelsLike: 10,
    uvIndex: 0,
    pressure: 1027,
    rainSensitivity: 2,
    rainProbability: 'Probabilidad muy baja de precipitaciones',
  },
  units: {
    temperature: '°C',
    wind: 'km/h',
    pressure: 'hPa',
  },
}