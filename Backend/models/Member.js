const mongoose = require('mongoose');
const MemberSchema = new mongoose.Schema({
  name: String,
  memberId: { type: String, index: true },
  email: String,
  phone: String,
  membershipType: String,
  joinDate: Date,
  createdAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model('Member', MemberSchema);
