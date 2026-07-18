import Conversation from '../models/Conversation.js';

// @desc    Get all conversations for the logged-in user
// @route   GET /api/conversations
// @access  Private
export const getConversations = async (req, res) => {
  try {
    const userId = req.user._id;

    // Find conversations where the user is a participant
    // Populate participants details (name, email, profilePicture, onlineStatus)
    // Populate lastMessage details
    // Sort descending by updatedAt so recently active chats rise to the top
    const conversations = await Conversation.find({
      participants: { $in: [userId] },
    })
      .populate({
        path: 'participants',
        select: 'name email profilePicture onlineStatus',
      })
      .populate({
        path: 'lastMessage',
        select: 'sender receiver text seen createdAt',
      })
      .sort({ updatedAt: -1 });

    res.json(conversations);
  } catch (error) {
    console.error('Error in getConversations controller:', error.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Find or create a 1-to-1 conversation with a target user
// @route   POST /api/conversations
// @access  Private
export const createConversation = async (req, res) => {
  try {
    const { userId } = req.body;
    const currentUserId = req.user._id;

    if (!userId) {
      return res.status(400).json({ message: 'Target userId is required' });
    }

    if (userId.toString() === currentUserId.toString()) {
      return res.status(400).json({ message: 'Cannot start a conversation with yourself' });
    }

    // Check if conversation already exists between current user and target user
    let conversation = await Conversation.findOne({
      participants: { $all: [currentUserId, userId] },
    })
      .populate({
        path: 'participants',
        select: 'name email profilePicture onlineStatus',
      })
      .populate({
        path: 'lastMessage',
        select: 'sender receiver text seen createdAt',
      });

    // If not, create a new one
    if (!conversation) {
      const newConversation = new Conversation({
        participants: [currentUserId, userId],
        lastMessage: null,
      });

      await newConversation.save();

      conversation = await Conversation.findById(newConversation._id).populate({
        path: 'participants',
        select: 'name email profilePicture onlineStatus',
      });
    }

    res.json(conversation);
  } catch (error) {
    console.error('Error in createConversation controller:', error.message);
    res.status(500).json({ message: 'Server Error' });
  }
};
