const express = require("express");
const mongoose = require("mongoose");

const app = express();
app.use(express.json()); // required to parse JSON request bodies

// =========================
// 1. Schemas & Models
// =========================

const bookSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, "Title is required"],
    trim: true,
  },
  author: {
    type: String,
    required: [true, "Author is required"],
    trim: true,
  },
  isbn: {
    type: String,
    required: [true, "ISBN is required"],
    unique: true,
    trim: true,
  },
  publishedYear: {
    type: Number,
    required: [true, "Published year is required"],
    min: [1000, "Published year must be a valid 4-digit year"],
    max: [new Date().getFullYear(), "Published year cannot be in the future"],
  },
  availability: {
    type: Boolean,
    default: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const memberSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Name is required"],
    trim: true,
  },
  email: {
    type: String,
    required: [true, "Email is required"],
    unique: true,
    trim: true,
    lowercase: true,
  },
  phone: {
    type: String,
    required: [true, "Phone number is required"],
    trim: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Book = mongoose.model("Book", bookSchema);
const Member = mongoose.model("Member", memberSchema);

// =========================
// 2. Book CRUD Routes
// =========================

// CREATE a book
app.post("/books", async (req, res) => {
  const book = await Book.create(req.body);
  res.status(201).json(book);
});

// READ all books
app.get("/books", async (req, res) => {
  const books = await Book.find();
  res.json(books);
});

// READ one book by ID
app.get("/books/:id", async (req, res) => {
  const book = await Book.findById(req.params.id);
  if (!book) return res.status(404).json({ error: "Book not found" });
  res.json(book);
});

// UPDATE a book by ID
app.put("/books/:id", async (req, res) => {
  const book = await Book.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { returnDocument: "after", runValidators: true }
  );
  if (!book) return res.status(404).json({ error: "Book not found" });
  res.json(book);
});

// DELETE a book by ID
app.delete("/books/:id", async (req, res) => {
  const book = await Book.findByIdAndDelete(req.params.id);
  if (!book) return res.status(404).json({ error: "Book not found" });
  res.json({ message: "Book deleted" });
});

// =========================
// 3. Member CRUD Routes
// =========================

// CREATE a member
app.post("/members", async (req, res) => {
  const member = await Member.create(req.body);
  res.status(201).json(member);
});

// READ all members
app.get("/members", async (req, res) => {
  const members = await Member.find();
  res.json(members);
});

// READ one member by ID
app.get("/members/:id", async (req, res) => {
  const member = await Member.findById(req.params.id);
  if (!member) return res.status(404).json({ error: "Member not found" });
  res.json(member);
});

// UPDATE a member by ID
app.put("/members/:id", async (req, res) => {
  const member = await Member.findByIdAndUpdate(
    req.params.id,
    { $set: req.body },
    { returnDocument: "after", runValidators: true }
  );
  if (!member) return res.status(404).json({ error: "Member not found" });
  res.json(member);
});

// DELETE a member by ID
app.delete("/members/:id", async (req, res) => {
  const member = await Member.findByIdAndDelete(req.params.id);
  if (!member) return res.status(404).json({ error: "Member not found" });
  res.json({ message: "Member deleted" });
});

// =========================
// 4. Error-Handling Middleware
// =========================

app.use((err, req, res, next) => {
  let status = err.status || 500;
  const badRequestErrors = ["ValidationError", "CastError"];

  if (badRequestErrors.includes(err.name)) {
    status = 400;
  }

  // MongoDB duplicate-key error (ISBN or email already exists)
  if (err.code === 11000) {
    status = 409;
    const field = Object.keys(err.keyPattern || {})[0] || "field";
    return res.status(status).json({
      error: `Duplicate ${field}: that value already exists.`,
    });
  }

  res.status(status).json({ error: err.message });
});

// =========================
// 5. Connect & Start Server
// =========================

async function start() {
  try {
    const uri =
      process.env.MONGODB_URI || "mongodb+srv://wmsm16_db_user:mC5CoYtlSjdSayxF@cluster0.xrjo4sp.mongodb.net/library_db";
    await mongoose.connect(uri);
    await Book.init(); // ensure unique index on isbn is built
    await Member.init(); // ensure unique index on email is built

    const port = process.env.PORT || 3000;
    app.listen(port, () => console.log(`Library API running on port ${port}`));
  } catch (error) {
    console.error("Startup failed:", error.message);
    process.exit(1);
  }
}

start();