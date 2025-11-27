const express = require('express');
const router = express.Router();
const Book = require('../models/Book');

router.post('/', async (req, res) => {
  const b = new Book(req.body);
  const saved = await b.save();
  res.json(saved);
});

router.get('/', async (req, res) => {
  const q = req.query.q;
  const filter = q ? { $or: [
    { title: { $regex: q, $options: 'i' } },
    { author: { $regex: q, $options: 'i' } },
    { isbn: { $regex: q, $options: 'i' } }
  ] } : {};
  const books = await Book.find(filter).sort({title:1});
  res.json(books);
});

router.get('/:id', async (req, res) => {
  const book = await Book.findById(req.params.id);
  res.json(book);
});

router.put('/:id', async (req, res) => {
  const updated = await Book.findByIdAndUpdate(req.params.id, req.body, {new:true});
  res.json(updated);
});


router.delete('/:id', async (req, res) => {
  await Book.findByIdAndDelete(req.params.id);
  res.json({ success:true });
});

module.exports = router;
