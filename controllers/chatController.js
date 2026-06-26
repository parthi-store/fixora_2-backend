const Message = require('../models/Message');
const User = require('../models/User');

exports.sendMessage = async (req, res) => {
  try {
    const { receiverId, message } = req.body;
    const msg = await Message.create({ senderId: req.user._id, receiverId, message });

    const io = req.app.get('io');
    io.to(`user_${receiverId}`).emit('new_message', msg);

    res.status(201).json({ success: true, message: msg });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getHistory = async (req, res) => {
  try {
    const { userId } = req.params;
    const messages = await Message.find({
      $or: [
        { senderId: req.user._id, receiverId: userId },
        { senderId: userId, receiverId: req.user._id }
      ]
    }).sort('createdAt');

    // Mark as read
    await Message.updateMany(
      { senderId: userId, receiverId: req.user._id, read: false },
      { read: true }
    );

    res.json({ success: true, messages });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getConversations = async (req, res) => {
  try {
    const myId = req.user._id;
    const messages = await Message.find({
      $or: [{ senderId: myId }, { receiverId: myId }]
    }).sort('-createdAt');

    const convMap = {};
    for (const msg of messages) {
      const otherId = msg.senderId.toString() === myId.toString()
        ? msg.receiverId.toString() : msg.senderId.toString();
      if (!convMap[otherId]) convMap[otherId] = msg;
    }

    const conversations = await Promise.all(
      Object.entries(convMap).map(async ([userId, lastMsg]) => {
        const user = await User.findById(userId).select('name role avatar');
        const unread = await Message.countDocuments({ senderId: userId, receiverId: myId, read: false });
        return { user, lastMessage: lastMsg, unread };
      })
    );

    res.json({ success: true, conversations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
