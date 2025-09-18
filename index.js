import express from "express";
import cors from "cors";
import morgan from "morgan";

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

// ✅ Default notes
let notes = [
  { id: 1, title: "Shopping List", content: "Buy milk and bread", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 2, title: "Homework", content: "Math exercises page 32", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 3, title: "Ideas", content: "Start a blog project", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
];
let currentId = 4; // since we already used IDs 1–3

// ✅ Middleware: Validation
function validateNote(req, res, next) {
  const { title, content } = req.body;
  if (!title || !content) {
    return res.status(400).json({ error: "Title and content are required" });
  }
  next();
}

// ✅ Middleware: Authentication
function checkAuth(req, res, next) {
  const apiKey = req.headers["x-api-key"];
  if (apiKey !== "mysecret123") {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}

// Apply authentication to all /notes routes
app.use("/notes", checkAuth);

// ✅ Create note at given index
app.post("/notes", validateNote, (req, res) => {
  const { title, content, index } = req.body;

  const newNote = {
    id: currentId++,
    title,
    content,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  // If index is provided and valid → insert at that position
  if (index !== undefined && !isNaN(index) && index >= 0 && index <= notes.length) {
    notes.splice(index, 0, newNote);
  } else {
    // Otherwise → push to end
    notes.push(newNote);
  }

  res.status(201).json(newNote);
});

// ✅ Get all notes
app.get("/notes", (req, res) => res.json(notes));

// ✅ Update note
app.put("/notes/:id", validateNote, (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) return res.status(400).json({ error: "Invalid ID" });

  const note = notes.find(n => n.id === id);
  if (!note) return res.status(404).json({ error: "Note not found" });

  note.title = req.body.title;
  note.content = req.body.content;
  note.updatedAt = new Date().toISOString();
  res.json(note);
});

// ✅ Delete note
app.delete("/notes/:id", (req, res) => {
  const id = parseInt(req.params.id);
  if (isNaN(id)) return res.status(400).json({ error: "Invalid ID" });

  const index = notes.findIndex(n => n.id === id);
  if (index === -1) return res.status(404).json({ error: "Note not found" });

  notes.splice(index, 1);
  res.status(204).send();
});

// ✅ Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Something went wrong!" });
});

// Start server
app.listen(3001, () => {
  console.log("✅ Notes API running at http://localhost:3001");
});
