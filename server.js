const express = require('express');
const fs = require('fs');
const path = require('path');
const bodyParser = require('body-parser');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const DATA_DIR = path.join(__dirname, 'data');
const CATEGORY_FILE = path.join(DATA_DIR, 'category.json');
const SAMPLE_FILE = path.join(DATA_DIR, 'sample.json');

function readJson(file) {
  try {
    const raw = fs.readFileSync(file, 'utf8');
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

function writeJson(file, obj) {
  fs.writeFileSync(file, JSON.stringify(obj, null, 2), 'utf8');
}

app.get('/api/categories', (req, res) => {
  const data = readJson(CATEGORY_FILE);
  if (!data) return res.status(500).json({ error: 'failed to read category.json' });
  res.json(data);
});

// Add a label to a record's neutral classification
app.post('/api/records/:id/labels', (req, res) => {
  const id = Number(req.params.id);
  const { Category, Subcategory, Label, Type } = req.body || {};
  if (!Category || !Subcategory || !Label) return res.status(400).json({ error: 'missing fields' });

  const target = (Type || 'neutral').toLowerCase();
  const allowed = ['like', 'dislike', 'neutral'];
  if (!allowed.includes(target)) return res.status(400).json({ error: 'invalid Type' });

  const sample = readJson(SAMPLE_FILE);
  if (!sample || !Array.isArray(sample.data)) return res.status(500).json({ error: 'failed to read sample.json' });

  const item = sample.data.find((it) => it.id === id);
  if (!item) return res.status(404).json({ error: 'record not found' });

  if (!item.classification) item.classification = { like: [], dislike: [], neutral: [] };
  if (!Array.isArray(item.classification[target])) item.classification[target] = [];

  const newLabel = { Category, Subcategory, Label };
  item.classification[target].push(newLabel);

  try {
    writeJson(SAMPLE_FILE, sample);
    res.json({ success: true, label: newLabel, type: target });
  } catch (e) {
    res.status(500).json({ error: 'failed to write sample.json' });
  }
});

// Delete a label from a record's neutral classification
app.delete('/api/records/:id/labels', (req, res) => {
  const id = Number(req.params.id);
  const { Category, Subcategory, Label, Type } = req.body || {};
  if (!Category || !Subcategory || !Label) return res.status(400).json({ error: 'missing fields' });

  const target = (Type || 'neutral').toLowerCase();
  const allowed = ['like', 'dislike', 'neutral'];
  if (!allowed.includes(target)) return res.status(400).json({ error: 'invalid Type' });

  const sample = readJson(SAMPLE_FILE);
  if (!sample || !Array.isArray(sample.data)) return res.status(500).json({ error: 'failed to read sample.json' });

  const item = sample.data.find((it) => it.id === id);
  if (!item) return res.status(404).json({ error: 'record not found' });

  if (!item.classification || !Array.isArray(item.classification[target])) {
    return res.status(404).json({ error: `no ${target} labels` });
  }

  const idx = item.classification[target].findIndex(l => l.Category === Category && l.Subcategory === Subcategory && l.Label === Label);
  if (idx === -1) return res.status(404).json({ error: 'label not found' });

  const removed = item.classification[target].splice(idx, 1)[0];

  try {
    writeJson(SAMPLE_FILE, sample);
    res.json({ success: true, removed, type: target });
  } catch (e) {
    res.status(500).json({ error: 'failed to write sample.json' });
  }
});

// Mark a record as completed (labeled = true)
app.post('/api/records/:id/complete', (req, res) => {
  const id = Number(req.params.id);
  const sample = readJson(SAMPLE_FILE);
  if (!sample || !Array.isArray(sample.data)) return res.status(500).json({ error: 'failed to read sample.json' });

  const item = sample.data.find((it) => it.id === id);
  if (!item) return res.status(404).json({ error: 'record not found' });

  item.labeled = true;

  try {
    writeJson(SAMPLE_FILE, sample);
    res.json({ success: true, id, labeled: true });
  } catch (e) {
    res.status(500).json({ error: 'failed to write sample.json' });
  }
});

// Mark a record as completed (labeled = false)
app.post('/api/records/:id/reset', (req, res) => {
  const id = Number(req.params.id);
  const sample = readJson(SAMPLE_FILE);
  if (!sample || !Array.isArray(sample.data)) return res.status(500).json({ error: 'failed to read sample.json' });

  const item = sample.data.find((it) => it.id === id);
  if (!item) return res.status(404).json({ error: 'record not found' });

  item.labeled = false;

  try {
    writeJson(SAMPLE_FILE, sample);
    res.json({ success: true, id, labeled: false });
  } catch (e) {
    res.status(500).json({ error: 'failed to write sample.json' });
  }
});

// Optional: get single record
app.get('/api/records/:id', (req, res) => {
  const id = Number(req.params.id);
  const sample = readJson(SAMPLE_FILE);
  if (!sample || !Array.isArray(sample.data)) return res.status(500).json({ error: 'failed to read sample.json' });
  const item = sample.data.find((it) => it.id === id);
  if (!item) return res.status(404).json({ error: 'record not found' });
  res.json(item);
});

// Get all records
app.get('/api/records', (req, res) => {
  const sample = readJson(SAMPLE_FILE);
  if (!sample || !Array.isArray(sample.data)) return res.status(500).json({ error: 'failed to read sample.json' });
  res.json(sample.data);
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Backend server listening on http://localhost:${PORT}`));
