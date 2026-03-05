import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import authRoutes from './routes/auth.js';
import usersRoutes from './routes/users.js';
import rolesRoutes from './routes/roles.js';

const app = new Hono().basePath('/api');

app.use('*', logger());
app.use(
  '*',
  cors({
    origin: ['http://localhost:3000'],
    credentials: true,
  }),
);

app.route('/auth', authRoutes);
app.route('/users', usersRoutes);
app.route('/roles', rolesRoutes);

app.get('/health', (c) => c.json({ status: 'ok' }));

const port = Number(process.env.PORT || 8080);

console.log(`Server starting on http://localhost:${port}`);

serve({ fetch: app.fetch, port });
