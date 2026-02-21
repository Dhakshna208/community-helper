const User = require('../models/User');

const getLeaderboard = async (req, res) => {
  try {
    const now = new Date();

    await User.updateMany(
      { weeklyResetAt: { $lte: now } },
      {
        $set: {
          weeklyHoursGiven: 0,
          weeklyChainSize: 0,
          weeklyResetAt: getNextMonday(),
        },
      }
    );

    const topUsers = await User.find()
      .select('name photoURL city weeklyHoursGiven weeklyChainSize hoursEarned')
      .sort({ weeklyHoursGiven: -1, weeklyChainSize: -1 })
      .limit(10);

    const leaderboard = topUsers.map((user, index) => ({
      rank: index + 1,
      _id: user._id,
      name: user.name,
      photoURL: user.photoURL,
      city: user.city,
      hoursGiven: user.weeklyHoursGiven,
      chainSize: user.weeklyChainSize,
      score: user.weeklyHoursGiven + user.weeklyChainSize,
    }));

    let currentUserRank = null;
    if (req.user) {
      const allUsers = await User.find()
        .select('_id weeklyHoursGiven weeklyChainSize')
        .sort({ weeklyHoursGiven: -1, weeklyChainSize: -1 });

      const idx = allUsers.findIndex((u) => u._id.toString() === req.user._id.toString());
      if (idx !== -1) {
        currentUserRank = idx + 1;
      }
    }

    res.json({ leaderboard, currentUserRank });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

function getNextMonday() {
  const now = new Date();
  const day = now.getDay();
  const diff = (1 - day + 7) % 7 || 7;
  const next = new Date(now);
  next.setDate(now.getDate() + diff);
  next.setHours(0, 0, 0, 0);
  return next;
}

module.exports = { getLeaderboard };
