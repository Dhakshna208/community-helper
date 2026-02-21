const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

const register = async (req, res) => {
  try {
    const { name, email, password, city } = req.body;

    if (!name || !email || !password || !city) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const user = await User.create({ name, email, password, city });

    res.status(201).json({
      token: generateToken(user._id),
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        city: user.city,
        photoURL: user.photoURL,
        skillsOffered: user.skillsOffered,
        skillsNeeded: user.skillsNeeded,
        hoursEarned: user.hoursEarned,
        hoursSpent: user.hoursSpent,
        payItForwardPending: user.payItForwardPending,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json({
      token: generateToken(user._id),
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        city: user.city,
        photoURL: user.photoURL,
        skillsOffered: user.skillsOffered,
        skillsNeeded: user.skillsNeeded,
        hoursEarned: user.hoursEarned,
        hoursSpent: user.hoursSpent,
        payItForwardPending: user.payItForwardPending,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { name, city, photoURL, skillsOffered, skillsNeeded } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) return res.status(404).json({ message: 'User not found' });

    if (name) user.name = name;
    if (city) user.city = city;
    if (photoURL !== undefined) user.photoURL = photoURL;
    if (skillsOffered) user.skillsOffered = skillsOffered;
    if (skillsNeeded) user.skillsNeeded = skillsNeeded;

    await user.save();

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      city: user.city,
      photoURL: user.photoURL,
      skillsOffered: user.skillsOffered,
      skillsNeeded: user.skillsNeeded,
      hoursEarned: user.hoursEarned,
      hoursSpent: user.hoursSpent,
      payItForwardPending: user.payItForwardPending,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { register, login, getMe, updateProfile, getUserById };
