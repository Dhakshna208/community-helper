const HelpRequest = require('../models/HelpRequest');
const HelpChain = require('../models/HelpChain');
const User = require('../models/User');
const { v4: uuidv4 } = require('uuid');

const getAllRequests = async (req, res) => {
  try {
    const requests = await HelpRequest.find({ status: 'open' })
      .populate('postedBy', 'name city photoURL')
      .sort({ type: -1, createdAt: -1 });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createRequest = async (req, res) => {
  try {
    const { title, description, skillNeeded, hours, type, location } = req.body;

    if (!title || !description || !skillNeeded || !hours || !location) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const poster = await User.findById(req.user._id);
    if (poster.hoursEarned < hours) {
      return res.status(400).json({ message: 'Insufficient hours balance' });
    }

    const request = await HelpRequest.create({
      title,
      description,
      skillNeeded,
      hours,
      type: type || 'normal',
      location,
      postedBy: req.user._id,
    });

    await request.populate('postedBy', 'name city photoURL');
    res.status(201).json(request);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const acceptRequest = async (req, res) => {
  try {
    const request = await HelpRequest.findById(req.params.id);

    if (!request) return res.status(404).json({ message: 'Request not found' });
    if (request.status !== 'open') return res.status(400).json({ message: 'Request is not open' });
    if (request.postedBy.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot accept your own request' });
    }

    request.acceptedBy = req.user._id;
    request.status = 'accepted';
    await request.save();
    await request.populate('postedBy acceptedBy', 'name city photoURL');

    res.json(request);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const completeRequest = async (req, res) => {
  try {
    const request = await HelpRequest.findById(req.params.id);

    if (!request) return res.status(404).json({ message: 'Request not found' });
    if (request.status !== 'accepted') return res.status(400).json({ message: 'Request is not in accepted state' });

    const userId = req.user._id.toString();
    const posterId = request.postedBy.toString();
    const helperId = request.acceptedBy.toString();

    if (userId !== posterId && userId !== helperId) {
      return res.status(403).json({ message: 'Not authorized to complete this request' });
    }

    if (userId === posterId) request.completedByPoster = true;
    if (userId === helperId) request.completedByHelper = true;

    if (request.completedByPoster && request.completedByHelper) {
      request.status = 'completed';

      const poster = await User.findById(posterId);
      const helper = await User.findById(helperId);

      poster.hoursSpent += request.hours;
      poster.hoursEarned = Math.max(0, poster.hoursEarned - request.hours);
      poster.payItForwardPending = true;

      helper.hoursEarned += request.hours;
      helper.weeklyHoursGiven += request.hours;
      helper.weeklyChainSize += 1;

      await poster.save();
      await helper.save();

      await updateHelpChain(helperId, posterId, request._id);
    }

    await request.save();
    await request.populate('postedBy acceptedBy', 'name city photoURL');
    res.json(request);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

async function updateHelpChain(helperId, receiverId, requestId) {
  let chain = await HelpChain.findOne({
    nodes: { $elemMatch: { receiverId: helperId } },
  });

  if (chain) {
    chain.nodes.push({ helperId, receiverId, requestId, timestamp: new Date() });
    await chain.save();
  } else {
    const chainId = uuidv4();
    await HelpChain.create({
      chainId,
      chainStartedBy: helperId,
      nodes: [{ helperId, receiverId, requestId, timestamp: new Date() }],
    });
  }
}

const getMyRequests = async (req, res) => {
  try {
    const requests = await HelpRequest.find({
      $or: [{ postedBy: req.user._id }, { acceptedBy: req.user._id }],
    })
      .populate('postedBy acceptedBy', 'name city photoURL')
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getAllRequests, createRequest, acceptRequest, completeRequest, getMyRequests };
