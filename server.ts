import 'dotenv/config';
import compression from 'compression';
import express from 'express';
import fs from 'fs';
import JSZip from 'jszip';
import path from 'path';
import {fileURLToPath} from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

function addDirToZip(
  zip: JSZip,
  absDir: string,
  relBase: string,
  ignorePrefixes: string[] = []
) {
  if (!fs.existsSync(absDir)) return;
  const entries = fs.readdirSync(absDir, {withFileTypes: true});
  for (const entry of entries) {
    const absPath = path.join(absDir, entry.name);
    const relPath = path.posix.join(relBase, entry.name);
    if (ignorePrefixes.some((p) => relPath === p || relPath.startsWith(`${p}/`))) {
      continue;
    }
    if (entry.isDirectory()) {
      addDirToZip(zip, absPath, relPath, ignorePrefixes);
    } else if (entry.isFile()) {
      zip.file(relPath, fs.readFileSync(absPath));
    }
  }
}

async function startServer() {
  const app = express();

  // Fast gzip/deflate compression for low-latency mobile & desktop delivery
  app.use(compression());
  app.use(express.json());

  // Lightweight security & performance headers
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Fast health check endpoint
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      region: 'UZ',
      timestamp: Date.now(),
    });
  });

  // Cached asset & metadata hint endpoint (no place data, only Uzbekistan regions & brand search presets)
  app.get('/api/uzbekistan-catalog', (_req, res) => {
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.json({
      countryCode: 'UZ',
      totalRegions: 14,
      supportedLanguages: ['uz', 'ru', 'en'],
    });
  });

  // Direct ZIP download endpoint (allowlisted source files only, excludes .env and node_modules)
  app.get('/api/download-source', async (_req, res) => {
    try {
      const zip = new JSZip();
      const rootFiles = [
        'package.json',
        'index.html',
        'tsconfig.json',
        'vite.config.ts',
        'server.ts',
        'vercel.json',
        'metadata.json',
        '.env.example',
        '.gitignore',
      ];
      for (const fileName of rootFiles) {
        const abs = path.join(__dirname, fileName);
        if (fs.existsSync(abs) && fs.statSync(abs).isFile()) {
          zip.file(fileName, fs.readFileSync(abs));
        }
      }
      addDirToZip(zip, path.join(__dirname, 'src'), 'src');
      addDirToZip(zip, path.join(__dirname, 'public'), 'public', [
        'public/assets/aistudio',
      ]);

      const buffer = await zip.generateAsync({
        type: 'nodebuffer',
        compression: 'DEFLATE',
        compressionOptions: {level: 6},
      });

      res.setHeader('Content-Type', 'application/zip');
      res.setHeader(
        'Content-Disposition',
        'attachment; filename="yaqin-uz-vercel.zip"'
      );
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      res.send(buffer);
    } catch (err) {
      console.error('ZIP export failed:', err);
      res.status(500).json({error: 'Unable to build source archive'});
    }
  });

  if (!isProd) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(
      express.static(distDir, {
        maxAge: '7d',
        etag: true,
      })
    );
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found. Run npm run build.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Yaqin.uz server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
