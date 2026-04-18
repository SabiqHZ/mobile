
const DEV_API = '192.168.0.10'; 

export const CONFIG = {
  API_URL: __DEV__ ? 'http://192.168.0.10:3000' : 'https://smart-vision-api.railway.app',
  SOCKET_URL: __DEV__ ? 'http://192.168.0.10:3000' : 'https://smart-vision-api.railway.app',
  UNIQUE_CODE_LENGTH: 8,
} as const;