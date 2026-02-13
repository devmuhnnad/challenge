import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import compression from 'compression';
import path from 'path';
import { subscribeRouter } from './routes/subscribe';
import { requestLogger } from './middleware/logger';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
  origin: '*', // Allow all origins for demo purposes
  methods: ['GET', 'POST'],
  credentials: true,
}));

app.use(compression()); // Enable gzip/brotli compression
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);

// Serve widget assets with caching headers
app.use('/assets', express.static(path.join(__dirname, '../../widget/dist'), {
  maxAge: '1d',
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.js')) {
      res.setHeader('Content-Type', 'application/javascript');
      res.setHeader('Cache-Control', 'public, max-age=86400'); // 1 day
    }
  },
}));

// API routes
app.use(subscribeRouter);

// Serve embed page
app.use('/embed', express.static(path.join(__dirname, '../../embed')));

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handler
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({ ok: false, error: 'server_error' });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📦 Widget available at http://localhost:${PORT}/assets/price-drop-widget.min.js`);
  console.log(`🔗 Embed page at http://localhost:${PORT}/embed/price-drop.html`);
});
