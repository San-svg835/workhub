import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

let io = null;

function parseCookie(cookieHeader = '', name) {
  const match = cookieHeader.split(';').map(c => c.trim()).find(c => c.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split('=')[1]) : null;
}

export function initSocketServer(httpServer) {
  const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map(o => o.trim().replace(/\/$/, ''));

  const corsOrigin = (origin, callback) => {
    if (!origin) return callback(null, true);
    const clean = origin.replace(/\/$/, '');
    if (allowedOrigins.includes(clean) || /^https:\/\/workshophub(-[a-z0-9-]+)?\.vercel\.app$/i.test(clean)) {
      return callback(null, true);
    }
    return callback(new Error(`Socket CORS blocked: ${origin}`));
  };

  io = new Server(httpServer, {
    cors: {
      origin: corsOrigin,
      credentials: true
    }
  });

  io.use(async (socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        parseCookie(socket.handshake.headers?.cookie, 'wh_token');
      if (token) {
        const payload = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(payload.id).select('_id role accountStatus name');
        if (user && user.accountStatus !== 'suspended' && user.accountStatus !== 'rejected') {
          socket.user = user;
        }
      }
    } catch {
      // Allow anonymous public viewers to subscribe to public workshop seat counts
    }
    next();
  });

  io.on('connection', (socket) => {
    if (socket.user) {
      socket.join(`user:${socket.user._id}`);
      socket.join(`role:${socket.user.role}`);
    }

    socket.on('join:workshop', (workshopId) => {
      if (typeof workshopId === 'string' && /^[a-f\d]{24}$/i.test(workshopId)) {
        socket.join(`workshop:${workshopId}`);
      }
    });

    socket.on('leave:workshop', (workshopId) => {
      if (typeof workshopId === 'string') {
        socket.leave(`workshop:${workshopId}`);
      }
    });

    socket.on('join:hostDashboard', () => {
      if (socket.user && (socket.user.role === 'host' || socket.user.role === 'admin')) {
        socket.join(`host:${socket.user._id}`);
      }
    });
  });

  return io;
}

export function getIO() {
  return io;
}

export function emitToUser(userId, event, payload) {
  if (!io || !userId) return;
  io.to(`user:${userId}`).emit(event, payload);
}

export function emitToAdmins(event, payload) {
  if (!io) return;
  io.to('role:admin').emit(event, payload);
}

export function emitWorkshopSeatUpdate(workshop) {
  if (!io || !workshop) return;
  const payload = {
    workshopId: String(workshop._id),
    capacity: workshop.capacity,
    availableSeats: workshop.availableSeats,
    confirmedBookings: workshop.confirmedBookings,
    cancelledBookings: workshop.cancelledBookings,
    occupancyPercentage: workshop.capacity ? Math.round((workshop.confirmedBookings / workshop.capacity) * 100) : 0,
    status: workshop.status,
    availabilityStatus: workshop.availabilityStatus
  };
  io.emit('seatUpdated', payload);
  io.to(`workshop:${workshop._id}`).emit('seatUpdated', payload);
  if (workshop.hostId) {
    io.to(`user:${workshop.hostId}`).emit('workshopCapacityUpdated', payload);
  }
}
