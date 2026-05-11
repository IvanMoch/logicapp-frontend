import axios from 'axios';

// En desarrollo local:
//  - Web / iOS simulator → http://localhost:3000
//  - Android emulator    → http://10.0.2.2:3000
//  - Dispositivo físico  → http://<IP-de-tu-red-local>:3000
export const API_URL = 'https://logicapp-backend.onrender.com';

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});
