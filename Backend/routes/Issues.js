const express = require("express");
const router = express.Router();
const Issue = require("../models/Issue");  
const Book = require("../models/Book");
const Member = require("../models/Member");

router.post("/issue", async (req, res) => {
  try {
    const { bookId, memberId, dueDate } = req.body;

    const book = await Book.findById(bookId);
    const member = await Member.findById(memberId);

    if (!book) return res.status(404).json({ error: "Book not found" });
    if (!member) return res.status(404).json({ error: "Member not found" });

    if (book.availableCopies <= 0)
      return res.status(400).json({ error: "No copies available" });

    book.availableCopies -= 1;
    await book.save();

    const issue = new Issue({
      bookId,
      memberId,
      issueDate: new Date(),
      dueDate,
      status: "issued",
      fine: 0
    });

    await issue.save();

    res.status(201).json({ message: "Book issued successfully", issue });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/return/:id", async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ error: "Issue record not found" });

    const book = await Book.findById(issue.bookId);

    issue.returnDate = new Date();
    issue.status = "returned";

    const due = new Date(issue.dueDate);
    const ret = new Date(issue.returnDate);

    let fineAmount = 0;
    if (ret > due) {
      const diff = Math.ceil((ret - due) / (1000 * 60 * 60 * 24));
      fineAmount = diff * 10; // ₹10 per day
    }

    issue.fine = fineAmount;
    await issue.save();

    if (book) {
      book.availableCopies += 1;
      await book.save();
    }

    res.json({ message: "Book returned", issue });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/active", async (req, res) => {
  try {
    const issues = await Issue.find({ status: "issued" })
      .populate("bookId")
      .populate("memberId");

    res.json(issues);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/overdue", async (req, res) => {
  try {
    const today = new Date();

    const overdue = await Issue.find({
      status: "issued",
      dueDate: { $lt: today }
    })
      .populate("bookId")
      .populate("memberId");

    res.json(overdue);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

