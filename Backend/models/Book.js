const mongoose = require('mongoose');
const BookSchema = new mongoose.Schema({
  title: String,
  author: String,
  isbn: { type: String, index: true },
  publisher: String,
  category: String,
  totalCopies: { type: Number, default: 1 },
  availableCopies: { type: Number, default: 1 },
  rack: String,
  createdAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model('Book', BookSchema);
