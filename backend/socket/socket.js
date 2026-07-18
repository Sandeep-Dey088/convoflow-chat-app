import { Server } from 'socket.io';
import http from 'http';
import express from 'express';
import User from '../models/User.js';
import Message from '../models/Message.js';

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: ['http://localhost:5173'],
    methods: ['GET', 'POST'],
  },
});

const userSocketMap = {}; // { userId: socketId }

export const getReceiverSocketId = (receiverId) => {
  return userSocketMap[receiverId];
};

io.on('connection', async (socket) => {
  const userId = socket.handshake.query.userId;

  if (userId && userId !== 'undefined') {
    userSocketMap[userId] = socket.id;
    console.log(`User connected: ${userId} with socket: ${socket.id}`);

    // Update onlineStatus in MongoDB
    try {
      await User.findByIdAndUpdate(userId, { onlineStatus: true });
    } catch (err) {
      console.error('Error updating onlineStatus on connection:', err.message);
    }

    // Broadcast list of all active online user IDs
    io.emit('onlineUsers', Object.keys(userSocketMap));
  }

  // Join conversation room
  socket.on('joinConversation', (conversationId) => {
    socket.join(conversationId);
    console.log(`Socket ${socket.id} joined conversation room: ${conversationId}`);
  });

  // Real-time message relay
  socket.on('sendMessage', (message) => {
    const { conversationId, receiver } = message;

    // Send to active room participants
    socket.to(conversationId).emit('receiveMessage', message);

    // Also send directly to the receiver's private socket ID (if online)
    // to dynamically update their sidebar conversations preview and sorting
    const receiverSocketId = getReceiverSocketId(receiver);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit('receiveMessage', message);
    }
  });

  // Typing indicators
  socket.on('typing', ({ conversationId, senderId }) => {
    socket.to(conversationId).emit('typing', { conversationId, senderId });
  });

  socket.on('stopTyping', ({ conversationId, senderId }) => {
    socket.to(conversationId).emit('stopTyping', { conversationId, senderId });
  });

  // Read receipts (Message seen tracking)
  socket.on('messageSeen', async ({ conversationId, messageIds, senderId }) => {
    try {
      // Mark selected messages as seen in DB
      await Message.updateMany(
        { _id: { $in: messageIds } },
        { $set: { seen: true } }
      );

      // Notify users in the conversation room
      socket.to(conversationId).emit('messageSeen', { conversationId, messageIds });

      // Direct emit to message sender if online
      const senderSocketId = getReceiverSocketId(senderId);
      if (senderSocketId) {
        io.to(senderSocketId).emit('messageSeen', { conversationId, messageIds });
      }
    } catch (err) {
      console.error('Error handling messageSeen socket event:', err.message);
    }
  });

  // Handle client disconnection
  socket.on('disconnect', async () => {
    if (userId && userId !== 'undefined') {
      delete userSocketMap[userId];
      console.log(`User disconnected: ${userId}`);

      try {
        await User.findByIdAndUpdate(userId, { onlineStatus: false });
      } catch (err) {
        console.error('Error updating onlineStatus on disconnect:', err.message);
      }

      // Broadcast list of all active online user IDs
      io.emit('onlineUsers', Object.keys(userSocketMap));
    }
  });
});

export { app, io, server };
