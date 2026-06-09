import { Server as SocketServer, Socket } from 'socket.io';
import { Client } from '../models/Client';
import { verifyJoinToken } from '../utils/jwt';
import { Session } from '../models/Session';
import logger from '../config/logger';

interface SocketClient extends Socket {
  sessionId?: string;
  userId?: string;
  role?: 'host' | 'client';
}

export const setupSocketHandlers = (io: SocketServer) => {
  // Track active rooms and peers
  const sessionRooms = new Map<string, Set<string>>();
  
  io.use(async (socket: SocketClient, next) => {
    const token = socket.handshake.auth.token;
    const sessionId = socket.handshake.auth.sessionId;
    const role = socket.handshake.auth.role;
    
    if (!token || !sessionId) {
      return next(new Error('Authentication required'));
    }
    
    if (role === 'client') {
      const decoded = verifyJoinToken(token);
      if (!decoded || decoded.sessionId !== sessionId) {
        return next(new Error('Invalid join token'));
      }
      socket.role = 'client';
      socket.sessionId = sessionId;
    } else if (role === 'host') {
      // Host authentication handled by HTTP session
      socket.role = 'host';
      socket.sessionId = sessionId;
      socket.userId = socket.handshake.auth.userId;
    } else {
      return next(new Error('Invalid role'));
    }
    
    next();
  });
  
  io.on('connection', (socket: SocketClient) => {
    const { sessionId, role } = socket;
    logger.info(`Socket connected: ${socket.id}, role: ${role}, session: ${sessionId}`);
    
    socket.join(`session:${sessionId}`);
    
    if (role === 'client') {
      handleClientConnection(socket, sessionId!);
    } else if (role === 'host') {
      handleHostConnection(socket, sessionId!);
    }
    
    // WebRTC signaling events
    socket.on('offer', ({ targetSocketId, offer }) => {
      socket.to(targetSocketId).emit('offer', { from: socket.id, offer });
    });
    
    socket.on('answer', ({ targetSocketId, answer }) => {
      socket.to(targetSocketId).emit('answer', { from: socket.id, answer });
    });
    
    socket.on('ice-candidate', ({ targetSocketId, candidate }) => {
      socket.to(targetSocketId).emit('ice-candidate', { from: socket.id, candidate });
    });
    
    socket.on('disconnect', async () => {
      logger.info(`Socket disconnected: ${socket.id}`);
      
      if (role === 'client') {
        await Client.findOneAndDelete({ socketId: socket.id });
        
        // Notify host in same session
        socket.to(`session:${sessionId}`).emit('client-left', { socketId: socket.id });
      }
      
      // Clean up room tracking
      if (sessionRooms.has(sessionId!)) {
        sessionRooms.get(sessionId!)?.delete(socket.id);
      }
    });
  });
  
  const handleClientConnection = async (socket: SocketClient, sessionId: string) => {
    try {
      const { displayName } = socket.handshake.auth;
      
      const client = await Client.create({
        sessionId,
        socketId: socket.id,
        displayName: displayName || `Client-${socket.id.slice(0, 6)}`,
        joinedAt: new Date(),
        lastSeen: new Date(),
      });
      
      socket.join(`session:${sessionId}`);
      
      if (!sessionRooms.has(sessionId)) {
        sessionRooms.set(sessionId, new Set());
      }
      sessionRooms.get(sessionId)!.add(socket.id);
      
      // Notify host in same session
      socket.to(`session:${sessionId}`).emit('client-joined', {
        clientId: client.id,
        socketId: socket.id,
        displayName: client.displayName,
      });
      
      logger.info(`Client ${client.displayName} joined session ${sessionId}`);
    } catch (error) {
      logger.error('Error handling client connection:', error);
      socket.disconnect();
    }
  };
  
  const handleHostConnection = async (socket: SocketClient, sessionId: string) => {
    try {
      const session = await Session.findById(sessionId);
      if (!session) {
        socket.disconnect();
        return;
      }
      
      // Get existing clients
      const clients = await Client.find({ sessionId }).select('socketId displayName joinedAt');
      
      const clientsList = clients.map(c => ({
        socketId: c.socketId,
        displayName: c.displayName,
        clientId: c.id,
      }));
      
      socket.emit('clients-list', { clients: clientsList });
      
      logger.info(`Host joined session ${sessionId} with ${clientsList.length} existing clients`);
    } catch (error) {
      logger.error('Error handling host connection:', error);
      socket.disconnect();
    }
  };
};