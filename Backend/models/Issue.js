const mongoose = require('mongoose');
const IssueSchema = new mongoose.Schema({
  book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book' },
  member: { type: mongoose.Schema.Types.ObjectId, ref: 'Member' },
  issueDate: { type: Date, default: Date.now },
  dueDate: Date,
  returnDate: Date,
  status: { type: String, enum: ['issued','returned','overdue'], default: 'issued' },
  fine: { type: Number, default: 0 }
});
module.exports = mongoose.model('Issue', IssueSchema);
