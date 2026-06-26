const setupSocket = (io) => {
  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    // Join user-specific room
    socket.on('join', (userId) => {
      socket.join(`user_${userId}`);
      console.log(`User ${userId} joined their room`);
    });

    // Technician location update
    socket.on('location_update', (data) => {
      const { technicianId, latitude, longitude } = data;
      io.emit(`location_${technicianId}`, { latitude, longitude, timestamp: new Date() });
    });

    // Chat typing indicator
    socket.on('typing', ({ receiverId, senderId }) => {
      io.to(`user_${receiverId}`).emit('user_typing', { senderId });
    });

    socket.on('stop_typing', ({ receiverId, senderId }) => {
      io.to(`user_${receiverId}`).emit('user_stop_typing', { senderId });
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });
};

module.exports = setupSocket;
