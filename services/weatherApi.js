// services/weatherApi.js
export async function fetchWeatherData(city = 'Madrid') {
  // SIMULADO: Reemplaza con API real (OpenWeatherMap, WeatherAPI, etc)
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        current: {
          temp: 22.5,
          condition: 'Parcialmente Nublado',
          maxTemp: 26.0,
          minTemp: 15.0,
        },
        airQuality: {
          index: 32,
          status: 'Bueno',
          description: 'Calidad del aire satisfactoria',
        },
        hourly: [
          { time: 'Ahora', temp: 21, windDir: 'NE', windSpeed: 3.2 },
          { time: '12:00', temp: 23, windDir: 'N', windSpeed: 2.8 },
          { time: '15:00', temp: 25, windDir: 'NO', windSpeed: 3.5 },
        ],
        sunTimes: {
          sunrise: '07:15',
          sunset: '18:45',
        },
        fiveDay: [
          { day: 'Hoy', condition: 'Nublado', max: 24, min: 14 },
          { day: 'Mañana', condition: 'Despejado', max: 26, min: 15 },
          { day: 'Jue.', condition: 'Lluvia', max: 22, min: 16 },
          { day: 'Vie.', condition: 'Parc. nublado', max: 23, min: 14 },
          { day: 'Sáb.', condition: 'Despejado', max: 27, min: 16 },
        ],
        details: {
          humidity: 78,
          feelsLike: 21,
          uvIndex: 4,
          pressure: 1018,
          rainSensitivity: 15,
          rainProbability: 'Probabilidad moderada de precipitaciones',
        },
      });
    }, 500);
  });
}

// Para usar API real (cuando tengas key):
/*
export async function fetchRealWeather(city) {
  const API_KEY = process.env.NEXT_PUBLIC_WEATHER_API_KEY;
  const response = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`
  );
  return await response.json();
}
*/