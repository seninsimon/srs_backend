import dotenv from 'dotenv';
dotenv.config();

import http from 'http';
import { Server as SocketServer } from 'socket.io';
import app from './app';
import { connectDB } from './config/database';
import { env } from './config/env';
import logger from './config/logger';
import { setupSocketHandlers } from './sockets/socketHandler';

const server = http.createServer(app);
const io = new SocketServer(server, {
  cors: {
    origin: env.CORS_ORIGIN,
    credentials: true,
  },
});

setupSocketHandlers(io);

const startServer = async () => {
  await connectDB();

  server.listen(env.PORT, () => {
    logger.info(`Server running on port ${env.PORT}`);
  });
};

startServer();