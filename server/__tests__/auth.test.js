const request = require('supertest');
const express = require('express');
const authRoutes = require('../routes/authRoutes');
const errorHandler = require('../middleware/errorMiddleware');

const app = express();
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use(errorHandler);

describe('Auth API', () => {
  test('POST /api/auth/register with invalid data returns 400', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'invalid-email', password: '123' });
    
    expect(res.statusCode).toBe(400);
    expect(res.body.success).toBe(false);
  });
});
