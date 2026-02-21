const mongoose = require('mongoose');

const helpRequestSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    skillNeeded: { type: String, required: true, trim: true },
    hours: { type: Number, required: true, min: 1 },
    type: { type: String, enum: ['normal', 'sos'], default: 'normal' },
    location: { type: String, required: true, trim: true },
    status: { type: String, enum: ['open', 'accepted', 'completed'], default: 'open' },
    postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    acceptedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    completedByPoster: { type: Boolean, default: false },
    completedByHelper: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('HelpRequest', helpRequestSchema);
