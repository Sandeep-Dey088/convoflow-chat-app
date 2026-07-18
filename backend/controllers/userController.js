import User from '../models/User.js';

// @desc    Get all users (excluding logged-in user) with optional name search
// @route   GET /api/users
// @access  Private
export const getAllUsers = async (req, res) => {
  try {
    const keyword = req.query.search
      ? {
          $and: [
            { name: { $regex: req.query.search, $options: 'i' } },
            { _id: { $ne: req.user._id } }, // Exclude logged in user
          ],
        }
      : { _id: { $ne: req.user._id } };

    const users = await User.find(keyword).select('-password');
    res.json(users);
  } catch (error) {
    console.error('Error in getAllUsers controller:', error.message);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get user profile by ID
// @route   GET /api/users/:id
// @access  Private
export const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    console.error('Error in getUserById controller:', error.message);
    res.status(500).json({ message: 'Server Error' });
  }
};
