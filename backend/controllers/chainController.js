const HelpChain = require('../models/HelpChain');
const User = require('../models/User');

const getChainForUser = async (req, res) => {
  try {
    const userId = req.params.userId;

    const chains = await HelpChain.find({
      $or: [
        { chainStartedBy: userId },
        { 'nodes.helperId': userId },
        { 'nodes.receiverId': userId },
      ],
    })
      .populate('nodes.helperId', 'name photoURL')
      .populate('nodes.receiverId', 'name photoURL')
      .populate('nodes.requestId', 'title skillNeeded hours');

    if (!chains.length) {
      return res.json({ nodes: [], links: [], totalReached: 0 });
    }

    const nodeMap = new Map();
    const links = [];

    for (const chain of chains) {
      for (const node of chain.nodes) {
        if (node.helperId && node.receiverId) {
          const helperId = node.helperId._id.toString();
          const receiverId = node.receiverId._id.toString();

          if (!nodeMap.has(helperId)) {
            nodeMap.set(helperId, {
              id: helperId,
              name: node.helperId.name,
              photoURL: node.helperId.photoURL,
            });
          }
          if (!nodeMap.has(receiverId)) {
            nodeMap.set(receiverId, {
              id: receiverId,
              name: node.receiverId.name,
              photoURL: node.receiverId.photoURL,
            });
          }

          links.push({
            source: helperId,
            target: receiverId,
            helpTitle: node.requestId?.title || 'Help given',
            skill: node.requestId?.skillNeeded || '',
            hours: node.requestId?.hours || 0,
            timestamp: node.timestamp,
          });
        }
      }
    }

    const uniqueIds = new Set();
    links.forEach((l) => {
      uniqueIds.add(l.source);
      uniqueIds.add(l.target);
    });
    const totalReached = uniqueIds.size;

    res.json({
      nodes: Array.from(nodeMap.values()),
      links,
      totalReached,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getChainForUser };
