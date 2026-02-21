const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    city: { type: String, required: true, trim: true },
    photoURL: { type: String, default: '' },
    skillsOffered: { type: [String], default: [] },
    skillsNeeded: { type: [String], default: [] },
    hoursEarned: { type: Number, default: 5 },
    hoursSpent: { type: Number, default: 0 },
    payItForwardPending: { type: Boolean, default: false },
    weeklyHoursGiven: { type: Number, default: 0 },
    weeklyChainSize: { type: Number, default: 0 },
    weeklyResetAt: { type: Date, default: () => getNextMonday() },
  },
  { timestamps: true }
);

function getNextMonday() {
  const now = new Date();
  const day = now.getDay();
  const diff = (1 - day + 7) % 7 || 7;
  const next = new Date(now);
  next.setDate(now.getDate() + diff);
  next.setHours(0, 0, 0, 0);
  return next;
}

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
