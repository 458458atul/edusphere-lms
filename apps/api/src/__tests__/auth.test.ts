import request from 'supertest';
import express from 'express';
import authRoutes from '../modules/auth/auth.routes';

const app = express();
app.use(express.json());
app.use('/api/v1/auth', authRoutes);

describe('Auth API Tests', () => {
  it('should return 400 for invalid registration data', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ email: 'invalid-email', password: '123' }); // Missing fullName
    
    // Bas status code check karo, body ka format chhodo
    expect(res.statusCode).toEqual(400); 
  });

  it('should return 401 for login with non-existent user', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'notfound@test.com', password: 'password123' });
    
    expect(res.statusCode).toEqual(401);
  });
});