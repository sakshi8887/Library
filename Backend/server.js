require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const booksRoute = require('./routes/Books');
const membersRoute = require('./routes/ Members');
const issuesRoute = require('./routes/Issues');

const app = express();
app.use(cors());
app.use(express.json());


app.use('/api/books',Books );
app.use('/api/members', Members);
app.use('/api/issues', Issues);

app.get('/', (req, res) => res.send('Library API'));


const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)   
  .then(() => {
    console.log('MongoDB Connected');
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => console.error('MongoDB connection error:', err));
