// server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { analyzeImage } = require('./geminiService.js');

const app = express();
const port = 3001; // We'll run the backend on a different port

app.use(cors()); // Allows the frontend to make requests
app.use(express.json({ limit: '10mb' })); // Allow large image payloads
// Prevent any accidental caching during development
app.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

app.get('/', (req, res) => {
  res.send('Persona Analyzer AI Backend is running!');
});

app.post('/analyze', async (req, res) => {
  try {
    const { base64Image } = req.body;
    if (!base64Image) {
      return res.status(400).json({ error: 'Missing base64Image in request body.' });
    }

    const result = await analyzeImage(base64Image);
    res.json(result);

  } catch (error) {
    console.error('Error in /analyze endpoint:', error);
    res.status(500).json({ error: error.message || 'Failed to analyze image.' });
  }
});

app.listen(port, () => {
  console.log(`Backend server listening at http://localhost:${port}`);
});