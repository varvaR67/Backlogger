import client from './client.js';

export const authApi = {
  /**
   * Register a new user
   * @param {string} username
   * @param {string} password
   */
  register: (username, password) =>
    client.post('/api/auth/register', { username, password }).then((res) => res.data),

  /**
   * Log in an existing user
   * @param {string} username
   * @param {string} password
   */
  login: (username, password) =>
    client.post('/api/auth/login', { username, password }).then((res) => res.data),
};

export default authApi;

