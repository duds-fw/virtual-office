import request from 'supertest';
import app from '../server.js';

describe('GET /api/v1/metrics', () => {
  const projectId = '123e4567-e89b-12d3-a456-426614174000';

  it('should return 401 when no auth token', async () => {
    const res = await request(app).get('/api/v1/metrics?projectId=' + projectId);
    expect(res.status).toBe(401);
  });

  it('should return 400 for missing projectId', async () => {
    const res = await request(app).get('/api/v1/metrics');
    expect(res.status).toBe(400);
  });

  it('should return 403 for non-admin user', async () => {
    const token = 'customer-token';
    const res = await request(app)
      .get('/api/v1/metrics?projectId=' + projectId)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });

  it('should return metrics for admin user', async () => {
    const token = 'admin-token';
    const res = await request(app)
      .get('/api/v1/metrics?projectId=' + projectId)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('status', 'ok');
    expect(res.body).toHaveProperty('metrics');
    expect(res.body.metrics).toHaveProperty('activeUsers');
  });
});
