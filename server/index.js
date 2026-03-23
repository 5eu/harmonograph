import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import { customAlphabet } from 'nanoid';
import Drawing from './models/Drawing.js';

dotenv.config({ path: new URL('.env', import.meta.url) });

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));

const nanoid = customAlphabet('abcdefghijklmnopqrstuvwxyz0123456789', 8);

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/harmonograph')
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB error:', err));

// Save a drawing
app.post('/api/drawings', async (req, res) => {
  try {
    const { name, params, previewData } = req.body;
    const shortId = nanoid();
    const drawing = await Drawing.create({ shortId, name, params, previewData });
    res.json({ shortId: drawing.shortId, id: drawing._id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to save drawing' });
  }
});

// Get a drawing by shortId
app.get('/api/drawings/:shortId', async (req, res) => {
  try {
    const drawing = await Drawing.findOneAndUpdate(
      { shortId: req.params.shortId },
      { $inc: { views: 1 } },
      { new: true }
    );
    if (!drawing) return res.status(404).json({ error: 'Not found' });
    res.json(drawing);
  } catch (err) {
    res.status(500).json({ error: 'Failed to get drawing' });
  }
});

// Gallery - recent drawings
app.get('/api/gallery', async (req, res) => {
  try {
    const drawings = await Drawing.find()
      .sort({ createdAt: -1 })
      .limit(20)
      .select('shortId name params.palette views createdAt previewData');
    res.json(drawings);
  } catch (err) {
    res.status(500).json({ error: 'Failed to get gallery' });
  }
});

// Presets
app.get('/api/presets', (req, res) => {
  res.json([
    {
      name: 'Rose Curve',
      params: {
        pendulums: [
          { amplitude: 200, frequency: 3, phase: 0, damping: 0.001 },
          { amplitude: 200, frequency: 2, phase: Math.PI/2, damping: 0.001 },
          { amplitude: 0, frequency: 1, phase: 0, damping: 0 },
          { amplitude: 0, frequency: 1, phase: 0, damping: 0 },
        ],
        penSize: 1.2, colorMode: 'velocity', palette: 'emerald', speed: 1,
      }
    },
    {
      name: 'Butterfly',
      params: {
        pendulums: [
          { amplitude: 220, frequency: 2, phase: 0, damping: 0.0008 },
          { amplitude: 180, frequency: 3, phase: Math.PI/4, damping: 0.001 },
          { amplitude: 60, frequency: 5, phase: Math.PI/3, damping: 0.002 },
          { amplitude: 40, frequency: 7, phase: 0, damping: 0.003 },
        ],
        penSize: 1, colorMode: 'velocity', palette: 'gold', speed: 1,
      }
    },
    {
      name: 'Orbit Decay',
      params: {
        pendulums: [
          { amplitude: 250, frequency: 2, phase: 0, damping: 0.003 },
          { amplitude: 250, frequency: 3, phase: Math.PI/2, damping: 0.003 },
          { amplitude: 0, frequency: 1, phase: 0, damping: 0 },
          { amplitude: 0, frequency: 1, phase: 0, damping: 0 },
        ],
        penSize: 0.8, colorMode: 'time', palette: 'copper', speed: 1.5,
      }
    },
    {
      name: 'Spiral Galaxy',
      params: {
        pendulums: [
          { amplitude: 200, frequency: 1, phase: 0, damping: 0.002 },
          { amplitude: 200, frequency: 1.001, phase: Math.PI/2, damping: 0.002 },
          { amplitude: 80, frequency: 7, phase: 0, damping: 0.005 },
          { amplitude: 40, frequency: 13, phase: Math.PI/3, damping: 0.008 },
        ],
        penSize: 0.6, colorMode: 'velocity', palette: 'deep', speed: 2,
      }
    },
    {
      name: 'Woven Silk',
      params: {
        pendulums: [
          { amplitude: 180, frequency: 3, phase: 0, damping: 0.0005 },
          { amplitude: 180, frequency: 4, phase: 0, damping: 0.0005 },
          { amplitude: 100, frequency: 7, phase: Math.PI/6, damping: 0.001 },
          { amplitude: 60, frequency: 11, phase: Math.PI/4, damping: 0.002 },
        ],
        penSize: 0.5, colorMode: 'angle', palette: 'emerald', speed: 1,
      }
    },
    {
      name: 'Heartbeat',
      params: {
        pendulums: [
          { amplitude: 200, frequency: 2, phase: 0, damping: 0.001 },
          { amplitude: 180, frequency: 3, phase: 0, damping: 0.001 },
          { amplitude: 120, frequency: 1, phase: Math.PI/2, damping: 0.0015 },
          { amplitude: 60, frequency: 4, phase: Math.PI/3, damping: 0.002 },
        ],
        penSize: 1, colorMode: 'curvature', palette: 'ruby', speed: 1,
      }
    },
  ]);
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Server on :${PORT}`));
