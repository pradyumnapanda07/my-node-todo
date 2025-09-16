// app.js
const express = require('express');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(express.json()); // to parse JSON bodies

// helper to read todos
async function readData() {
  try {
    const text = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(text || '[]');
  } catch {
    return [];
  }
}

// helper to write todos
async function writeData(data) {
  await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

// GET /todos
// GET /
// GET /todos - list all todos
app.get('/todos', async (req, res) => {
  const todos = await readData();
  res.json(todos);
});

// GET / - welcome message
app.get('/', (req, res) => {
  res.send('Welcome to the TODO API! Use /todos to manage your tasks.');
});


// POST /todos
app.post('/todos', async (req, res) => {
  const todos = await readData();
  const newTodo = {
    id: Date.now().toString(),
    title: req.body.title || 'Untitled',
    done: false
  };
  todos.push(newTodo);
  await writeData(todos);
  res.status(201).json(newTodo);
});

// PUT /todos/:id
app.put('/todos/:id', async (req, res) => {
  const todos = await readData();
  const idx = todos.findIndex(t => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  todos[idx] = { ...todos[idx], ...req.body };
  await writeData(todos);
  res.json(todos[idx]);
});

// DELETE /todos/:id
app.delete('/todos/:id', async (req, res) => {
  let todos = await readData();
  const originalLength = todos.length;
  todos = todos.filter(t => t.id !== req.params.id);
  if (todos.length === originalLength) return res.status(404).json({ error: 'Not found' });
  await writeData(todos);
  res.status(204).end();
});

app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});

