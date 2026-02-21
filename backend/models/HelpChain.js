const mongoose = require('mongoose');

const chainNodeSchema = new mongoose.Schema(
  {
    helperId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    receiverId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    requestId: { type: mongoose.Schema.Types.ObjectId, ref: 'HelpRequest', required: true },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const helpChainSchema = new mongoose.Schema(
  {
    chainId: { type: String, required: true, unique: true },
    chainStartedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    nodes: [chainNodeSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('HelpChain', helpChainSchema);
