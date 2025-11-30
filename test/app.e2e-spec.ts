import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from '../src/users/user.entity';

describe('API E2E Tests', () => {
  let app: INestApplication<App>;
  let userRepository: any;
  let authToken: string;
  let adminToken: string;
  let userId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    await app.init();

    userRepository = moduleFixture.get(getRepositoryToken(User));
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Authentication (e2e)', () => {
    const userCredentials = {
      email: 'testuser@example.com',
      password: 'password123',
    };

    const adminCredentials = {
      email: 'admin@example.com',
      password: 'adminpass123',
    };

    it('/users/register (POST) - should register a new user', () => {
      return request(app.getHttpServer())
        .post('/users/register')
        .send(userCredentials)
        .expect(201)
        .then((response) => {
          expect(response.body).toHaveProperty('id');
          expect(response.body.email).toBe(userCredentials.email);
          userId = response.body.id;
        });
    });

    it('/users/register (POST) - should register admin user', async () => {
      const response = await request(app.getHttpServer())
        .post('/users/register')
        .send(adminCredentials)
        .expect(201);

      await userRepository.update(response.body.id, { role: 'admin' });
    });

    it('/users/register (POST) - should fail with duplicate email', () => {
      return request(app.getHttpServer())
        .post('/users/register')
        .send(userCredentials)
        .expect(409);
    });

    it('/users/register (POST) - should fail with invalid email', () => {
      return request(app.getHttpServer())
        .post('/users/register')
        .send({
          email: 'invalid-email',
          password: 'password123',
        })
        .expect(400);
    });

    it('/users/register (POST) - should fail with short password', () => {
      return request(app.getHttpServer())
        .post('/users/register')
        .send({
          email: 'another@example.com',
          password: '123',
        })
        .expect(400);
    });

    it('/auth/login (POST) - should login successfully', () => {
      return request(app.getHttpServer())
        .post('/auth/login')
        .send(userCredentials)
        .expect(201)
        .then((response) => {
          expect(response.body).toHaveProperty('accessToken');
          authToken = response.body.accessToken;
        });
    });

    it('/auth/login (POST) - should login admin successfully', () => {
      return request(app.getHttpServer())
        .post('/auth/login')
        .send(adminCredentials)
        .expect(201)
        .then((response) => {
          expect(response.body).toHaveProperty('accessToken');
          adminToken = response.body.accessToken;
        });
    });

    it('/auth/login (POST) - should fail with wrong password', () => {
      return request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: userCredentials.email,
          password: 'wrongpassword',
        })
        .expect(401);
    });

    it('/auth/login (POST) - should fail with non-existent email', () => {
      return request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'password123',
        })
        .expect(401);
    });
  });

  describe('Users CRUD (e2e)', () => {
    it('/users/:id (GET) - should get user by id with auth', () => {
      return request(app.getHttpServer())
        .get(`/users/${userId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200)
        .then((response) => {
          expect(response.body).toHaveProperty('id');
          expect(response.body.email).toBe('testuser@example.com');
        });
    });

    it('/users/:id (GET) - should fail without auth', () => {
      return request(app.getHttpServer())
        .get(`/users/${userId}`)
        .expect(401);
    });

    it('/users (GET) - should get all users with admin role', () => {
      return request(app.getHttpServer())
        .get('/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200)
        .then((response) => {
          expect(Array.isArray(response.body)).toBe(true);
          expect(response.body.length).toBeGreaterThan(0);
        });
    });

    it('/users (GET) - should fail without admin role', () => {
      return request(app.getHttpServer())
        .get('/users')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(403);
    });

    it('/users/:id (PUT) - should update user with auth', () => {
      return request(app.getHttpServer())
        .put(`/users/${userId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          email: 'updated@example.com',
        })
        .expect(200)
        .then((response) => {
          expect(response.body.email).toBe('updated@example.com');
        });
    });

    it('/users/:id (PUT) - should fail without auth', () => {
      return request(app.getHttpServer())
        .put(`/users/${userId}`)
        .send({
          email: 'test@example.com',
        })
        .expect(401);
    });

    it('/users/:id (DELETE) - should delete user with admin role', () => {
      return request(app.getHttpServer())
        .delete(`/users/${userId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200)
        .then((response) => {
          expect(response.body).toHaveProperty('message');
        });
    });

    it('/users/:id (DELETE) - should fail without admin role', async () => {
      const newUser = await request(app.getHttpServer())
        .post('/users/register')
        .send({
          email: 'todelete@example.com',
          password: 'password123',
        });

      return request(app.getHttpServer())
        .delete(`/users/${newUser.body.id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(403);
    });
  });

  describe('App Root (e2e)', () => {
    it('/ (GET)', () => {
      return request(app.getHttpServer())
        .get('/')
        .expect(200)
        .expect('Hello World!');
    });
  });
});
