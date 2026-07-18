import Message from '../models/Message.js';
import Conversation from '../models/Conversation.js';

// @desc    Get messages for a conversation
// @route   GET /api/messages/:conversationId
// @access  Private
export const getMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;

    const messages = await Message.find({ conversationId }).sort({ createdAt: 1 });

    res.json(messages);
  } catch (error) {
    console.error('Error in getMessages controller:', error.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Send a new message
// @route   POST /api/messages
// @access  Private
export const sendMessage = async (req, res) => {
  try {
    const { conversationId, receiverId, text } = req.body;
    const senderId = req.user._id;

    if (!conversationId || !receiverId || !text) {
      return res.status(400).json({ message: 'Please provide conversationId, receiverId and text' });
    }

    // Double check conversation exists
    const conversationExists = await Conversation.findById(conversationId);
    if (!conversationExists) {
      return res.status(404).json({ message: 'Conversation not found' });
    }

    // Create the message document
    const message = new Message({
      conversationId,
      sender: senderId,
      receiver: receiverId,
      text,
      seen: false,
    });

    await message.save();

    // Update Conversation with the latest message reference
    conversationExists.lastMessage = message._id;
    await conversationExists.save();

    res.status(201).json(message);
  } catch (error) {
    console.error('Error in sendMessage controller:', error.message);
    res.status(500).json({ message: 'Server Error' });
  }
};
