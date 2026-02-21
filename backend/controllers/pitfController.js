const User = require('../models/User');
const HelpRequest = require('../models/HelpRequest');
const HelpChain = require('../models/HelpChain');

const getStatus = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('payItForwardPending');
    res.json({ payItForwardPending: user.payItForwardPending });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const fulfillPITF = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user.payItForwardPending) {
      return res.status(400).json({ message: 'No Pay It Forward pending' });
    }

    const request = await HelpRequest.findById(req.params.requestId);
    if (!request) return res.status(404).json({ message: 'Request not found' });
    if (request.status !== 'accepted') {
      return res.status(400).json({ message: 'Request is not in accepted state' });
    }

    const helperId = request.acceptedBy?.toString();
    if (helperId !== user._id.toString()) {
      return res.status(403).json({ message: 'You are not the helper for this request' });
    }

    if (!request.completedByHelper) {
      request.completedByHelper = true;
    }

    if (request.completedByPoster && request.completedByHelper) {
      request.status = 'completed';

      const poster = await User.findById(request.postedBy);
      poster.hoursSpent += request.hours;
      poster.hoursEarned = Math.max(0, poster.hoursEarned - request.hours);
      poster.payItForwardPending = true;
      await poster.save();

      user.hoursEarned += request.hours;
      user.weeklyHoursGiven += request.hours;
      user.weeklyChainSize += 1;
    }

    user.payItForwardPending = false;
    await user.save();
    await request.save();

    res.json({ message: 'Pay It Forward fulfilled!', user, request });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getStatus, fulfillPITF };
