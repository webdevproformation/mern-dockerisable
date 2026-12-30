const express = require('express');
const { MongoClient, ObjectId } = require('mongodb');

const PORT = process.env.PORT || 3000;
const MONGO_URL = process.env.MONGO_URL || 'mongodb://localhost:27017/todo';

const app = express();
app.use(express.json());

let db;

app.get('/api/health', async (req, res) => {
  try {
    await db.command({ ping: 1 });
    res.json({ status: 'ok', db: 'up' });
  } catch {
    res.status(503).json({ status: 'ko', db: 'down' });
  }
});

app.get('/api/todos', async (req, res) => {
  res.json(await db.collection('todos').find().sort({ _id: -1 }).toArray());
});

app.post('/api/todos', async (req, res) => {
  const { titre } = req.body;
  if (!titre) return res.status(400).json({ error: 'titre requis' });
  const todo = { titre, fait: false, creeLe: new Date() };
  const { insertedId } = await db.collection('todos').insertOne(todo);
  res.status(201).json({ _id: insertedId, ...todo });
});

app.patch('/api/todos/:id', async (req, res) => {
  await db.collection('todos').updateOne(
    { _id: new ObjectId(req.params.id) },
    { $set: { fait: !!req.body.fait } }
  );
  res.sendStatus(204);
});

app.delete('/api/todos/:id', async (req, res) => {
  await db.collection('todos').deleteOne({ _id: new ObjectId(req.params.id) });
  res.sendStatus(204);
});

async function start() {
  const client = new MongoClient(MONGO_URL);
  // Le driver retente la connexion ; on boucle par sécurité au démarrage
  for (let i = 1; i <= 10; i++) {
    try {
      await client.connect();
      break;
    } catch (e) {
      console.log(`MongoDB indisponible (tentative ${i}/10)…`);
      await new Promise(r => setTimeout(r, 3000));
    }
  }
  db = client.db();
  const server = app.listen(PORT, () => console.log(`API sur :${PORT}`));
  process.on('SIGTERM', () => server.close(() => client.close().then(() => process.exit(0))));
}

start();