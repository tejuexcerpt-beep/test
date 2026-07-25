const jwt = require('jsonwebtoken');
const { Message, Notification } = require('../models');
const User = require('../models/User');

const connectedUsers = new Map();

const initSocket = (io) => {
  // Auth middleware for socket
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.query.token;
      if (!token) return next(new Error('Authentication error'));
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('firstName lastName role panel avatar');
      if (!user) return next(new Error('User not found'));
      socket.user = user;
      next();
    } catch {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.user._id.toString();
    connectedUsers.set(userId, socket.id);

    // Join personal room
    socket.join(`user_${userId}`);
    socket.join(`panel_${socket.user.panel}`);
    socket.join(`role_${socket.user.role}`);

    console.log(`✅ Socket connected: ${socket.user.firstName} (${socket.user.role})`);

    // Emit online status
    io.emit('user_online', { userId, name: `${socket.user.firstName} ${socket.user.lastName}` });

    // Handle joining course room
    socket.on('join_course', (courseId) => {
      socket.join(`course_${courseId}`);
    });

    // Handle sending chat message
    socket.on('send_message', async (data) => {
      try {
        const { roomId, receiverId, content, type = 'text', fileUrl } = data;
        const message = await Message.create({
          roomId,
          senderId: socket.user._id,
          receiverId,
          content,
          type,
          fileUrl,
          panel: socket.user.panel,
        });
        const populated = await Message.findById(message._id).populate('senderId', 'firstName lastName avatar');
        io.to(roomId).emit('new_message', populated);

        // Notify receiver
        if (receiverId) {
          const receiverSocketId = connectedUsers.get(receiverId);
          if (receiverSocketId) {
            io.to(`user_${receiverId}`).emit('message_notification', {
              from: `${socket.user.firstName} ${socket.user.lastName}`,
              content,
              roomId,
            });
          }
        }
      } catch (err) {
        socket.emit('error', { message: err.message });
      }
    });

    // Join chat room
    socket.on('join_room', (roomId) => {
      socket.join(roomId);
      socket.emit('joined_room', { roomId });
    });

    socket.on('leave_room', (roomId) => {
      socket.leave(roomId);
    });

    // Typing indicators
    socket.on('typing_start', (data) => {
      socket.to(data.roomId).emit('user_typing', { userId, name: socket.user.firstName });
    });

    socket.on('typing_stop', (data) => {
      socket.to(data.roomId).emit('user_stopped_typing', { userId });
    });

    // Mark message as read
    socket.on('mark_read', async (messageId) => {
      try {
        await Message.findByIdAndUpdate(messageId, { isRead: true, readAt: new Date() });
        socket.emit('message_read', { messageId });
      } catch {}
    });

    // Live session events
    socket.on('join_session', (sessionId) => {
      socket.join(`session_${sessionId}`);
      io.to(`session_${sessionId}`).emit('participant_joined', { userId, name: `${socket.user.firstName} ${socket.user.lastName}` });
    });

    socket.on('session_message', (data) => {
      io.to(`session_${data.sessionId}`).emit('session_chat', { ...data, userId, userName: socket.user.firstName });
    });

    socket.on('raise_hand', (data) => {
      io.to(`session_${data.sessionId}`).emit('hand_raised', { userId, userName: socket.user.firstName });
    });

    // Notification acknowledgment
    socket.on('ack_notification', async (notificationId) => {
      try {
        await Notification.findByIdAndUpdate(notificationId, { isRead: true, readAt: new Date() });
      } catch {}
    });

    socket.on('disconnect', () => {
      connectedUsers.delete(userId);
      io.emit('user_offline', { userId });
      console.log(`❌ Socket disconnected: ${socket.user.firstName}`);
    });
  });
};

// Utility to send notification via socket from controllers
const emitNotification = (io, userId, notification) => {
  io.to(`user_${userId}`).emit('notification', notification);
};

const emitToPanel = (io, panel, event, data) => {
  io.to(`panel_${panel}`).emit(event, data);
};

const emitBroadcast = (io, event, data) => {
  io.emit(event, data);
};

module.exports = { initSocket, emitNotification, emitToPanel, emitBroadcast };
