const request = require('supertest');
const app = require('../index');

describe('Tasks API', () => {
  describe('GET /api/tasks', () => {
    it('should return an array of tasks', async () => {
      const response = await request(app)
        .get('/api/tasks')
        .expect(200);
      
      expect(Array.isArray(response.body)).toBe(true);
    });
  });

  describe('POST /api/tasks', () => {
    it('should create a new task', async () => {
      const taskData = {
        title: 'Test Task',
        description: 'Test Description',
        priority: 'medium'
      };

      const response = await request(app)
        .post('/api/tasks')
        .send(taskData)
        .expect(201);
      
      expect(response.body.title).toBe(taskData.title);
      expect(response.body.description).toBe(taskData.description);
      expect(response.body.priority).toBe(taskData.priority);
    });

    it('should return 400 if title is missing', async () => {
      const taskData = {
        description: 'Test Description'
      };

      await request(app)
        .post('/api/tasks')
        .send(taskData)
        .expect(400);
    });
  });

  describe('GET /api/health', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/api/health')
        .expect(200);
      
      expect(response.body.status).toBe('OK');
      expect(response.body.timestamp).toBeDefined();
    });
  });
});