import mongoose from 'mongoose';

const drawingSchema = new mongoose.Schema({
  shortId: { type: String, required: true, unique: true, index: true },
  name: { type: String, default: 'Untitled' },
  params: {
    pendulums: [{
      amplitude: Number,
      frequency: Number,
      phase: Number,
      damping: Number,
    }],
    penSize: Number,
    colorMode: String,
    palette: String,
    speed: Number,
  },
  previewData: String, // base64 thumbnail
  views: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model('Drawing', drawingSchema);
