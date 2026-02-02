import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true, //Allows sending cookies (Refresh Token) to backend
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Attach Access Token if it exists
api.interceptors.request.use((config) => {
  const token = typeof window!== 'undefined'? localStorage.getItem('accessToken') : null;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Response Interceptor
 * 
 * Handles 401 Unauthorized errors globally.
 * 1. Catch 401 error.
 * 2. Attempt to refresh the session using the /auth/refresh-token endpoint.
 *    (This endpoint uses the HttpOnly cookie automatically sent by the browser).
 * 3. If successful:
 *    - Save new Access Token.
 *    - Retry the original failed request with the new token.
 * 4. If failed:
 *    - Clear local session.
 *    - Redirect user to Login.
 */
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Check if error is 401 and we haven't retried yet (avoid infinite loops)
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        console.log("Access token expired. Attempting refresh...");
        // Call refresh endpoint - strictly uses cookie
        const { data } = await api.post('/auth/refresh-token');
        
        // Update local storage with new access token
        if (typeof window !== 'undefined') {
          localStorage.setItem('accessToken', data.accessToken);
        }

        // Update authorization header for the original request
        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
        
        console.log("Token refreshed. Retrying request...");
        return api(originalRequest);
      } catch (refreshError) {
        // Refresh failed (cookie expired or invalid)
        console.error("Refresh failed. Redirecting to login.");
        
        if (typeof window !== 'undefined') {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('user'); // Also clear user data
          window.location.href = '/en/login';
        }
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);

export default api;