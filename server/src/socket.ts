import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';

let io: Server;
const JWT_SECRET = process.env.JWT_SECRET || 'aethertask_super_secret_key_123';

export const initSocket = (server: HttpServer): Server => {
  io = new Server(server, {
    cors: {
      origin: '*', // Restrict to front-end in production, allow all in dev
      methods: ['GET', 'POST', 'PUT', 'DELETE'],
    },
  });

  // Socket authentication middleware
  io.use((socket: Socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.query?.token;

    if (!token) {
      return next(new Error('Authentication error: No token provided'));
    }

    try {
      const decoded = jwt.verify(token, JWT_SECRET) as { id: string };
      socket.data = { userId: decoded.id };
      next();
    } catch (err) {
      return next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', (socket: Socket) => {
    const userId = socket.data.userId;
    
    // Join the private workspace room for this specific user
    socket.join(userId);
    console.log(`[WS] User ${userId} joined room. (Socket ID: ${socket.id})`);

    socket.on('disconnect', () => {
      console.log(`[WS] Socket ${socket.id} disconnected.`);
    });
  });

  return io;
};

export const getIO = (): Server => {
  if (!io) {
    throw new Error('Socket.io has not been initialized yet!');
  }
  return io;
};
