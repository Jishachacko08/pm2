import axios from 'axios';

const api = axios.create({
  baseURL: 'https://wiinnova.com/pm_react_laravel/backend/public/api',
  headers: {
    Accept: 'application/json',
  },
});

// 🛠 Apply token immediately
const storedToken = localStorage.getItem('token');
if (storedToken) {
  api.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
}

// 🛠 Ensure all future requests also carry token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;

















// import axios from 'axios';

// const api = axios.create({
//   baseURL: 'https://wiinnova.com/pm_react_laravel/backend/public/api',
//   headers: {
//     Accept: 'application/json',
//   },
//   withCredentials: true, // You may set to true if backend requires cookies
// });

// // Attach token to every request
// api.interceptors.request.use(
//   (config) => {
//     const token = localStorage.getItem('token');
//     if (token) {
//       config.headers['Authorization'] = `Bearer ${token}`;
//     }
//     return config;
//   },
//   (error) => Promise.reject(error)
// );

// // Handle connection reset or 500 errors gracefully
// api.interceptors.response.use(
//   response => response,
//   error => {
//     if (error.code === 'ERR_NETWORK' || error.message.includes('Connection reset')) {
//       console.error('Connection reset or network error');
//     }
//     return Promise.reject(error);
//   }
// );

// export default api;
