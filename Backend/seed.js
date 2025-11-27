require('dotenv').config();
const xlsx = require('xlsx');
const mongoose = require('mongoose');
const Book = require('./models/Book');
const Member = require('./models/Member');
const Issue = require('./models/Issue');

const workbook = xlsx.readFile(process.env.EXCEL_PATH || '../technical coding 2Library Management 1.xlsx');

function sheetToJson(name) {
  const sheet = workbook.Sheets[name];
  if (!sheet) return [];
  return xlsx.utils.sheet_to_json(sheet, {defval: null});
}

async function seed() {
  await mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
  console.log('Connected to DB');

  
  const books = sheetToJson('Master List of Books');
  const members = sheetToJson('Master List of Memberships');
  const issues = sheetToJson('Active Issues ');

  
  await Book.deleteMany({});
  await Member.deleteMany({});
  await Issue.deleteMany({});

  
  await Book.insertMany(books.map(b => ({
    title: b.Title || b['Book Title'] || b['Title'],
    author: b.Author || b['Author'],
    isbn: String(b.ISBN || b['ISBN'] || ''),
    publisher: b.Publisher || '',
    category: b.Category || b['Genre'] || '',
    totalCopies: Number(b['Copies'] || b['Total Copies'] || 1),
    availableCopies: Number(b['Available'] || b['Available Copies'] || b['Copies'] || 1),
    rack: b.Rack || b['Shelf'] || ''
  })));

  await Member.insertMany(members.map(m => ({
    name: m.Name || m['Member Name'],
    memberId: String(m['Membership ID'] || m['Member ID'] || m['ID']),
    email: m.Email || m['E Mail Id'] || '',
    phone: String(m['Contact No'] || m['Phone'] || ''),
    membershipType: m['Type'] || m['Membership Type'] || 'Regular',
    joinDate: m['Join Date'] ? new Date(m['Join Date']) : new Date()
  })));

  
  const bookMap = {};
  const memberMap = {};
  const allBooks = await Book.find();
  const allMembers = await Member.find();
  allBooks.forEach(b => { if(b.isbn) bookMap[b.isbn] = b._id; });
  allMembers.forEach(m => { if(m.memberId) memberMap[m.memberId] = m._id; });

  const issueDocs = issues.map(i => ({
    book: bookMap[String(i.ISBN || i['Book ISBN'] || i['ISBN'])] || null,
    member: memberMap[String(i['Membership ID'] || i['Member ID'] || i['ID'])] || null,
    issueDate: i['Issue Date'] ? new Date(i['Issue Date']) : new Date(),
    dueDate: i['Due Date'] ? new Date(i['Due Date']) : null,
    returnDate: i['Return Date'] ? new Date(i['Return Date']) : null,
    status: (i['Return Date'] || i['Status'] === 'Returned') ? 'returned' : 'issued',
    fine: Number(i['Fine'] || 0)
  }));

  await Issue.insertMany(issueDocs);

  console.log('Seeding done');
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
