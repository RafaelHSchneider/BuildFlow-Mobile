import { api } from './base';

export const auth = {
  login: (email, password) => 
    api.post('/auth/login', { email, password }),
  
  logout: () => 
    api.post('/auth/logout', {}),
  
  refreshToken: () => 
    api.post('/auth/refresh', {}),
};
