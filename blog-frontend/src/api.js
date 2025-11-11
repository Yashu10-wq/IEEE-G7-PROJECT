import axios from 'axios';

// 1. Get the backend URL from the environment variable
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// 2. Create an Axios instance
const api = axios.create({
  baseURL: `${API_BASE_URL}/api`, // All requests will automatically start with this
});

/*
  3. Set up an "interceptor" to automatically add our auth token (the JWT)
     to every single API request, *if* we have one.
     This is far better than adding it to every fetch call manually.
*/
api.interceptors.request.use(
  (config) => {
    // Get the user data from local storage
    const userString = localStorage.getItem('user');
    if (userString) {
      const user = JSON.parse(userString);
      if (user && user.token) {
        // Add the token to the 'Authorization' header
        config.headers['Authorization'] = `Bearer ${user.token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 4. Export the configured instance to be used by our components
export default api;
