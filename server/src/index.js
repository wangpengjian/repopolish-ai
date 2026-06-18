import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { fetchGitHubTarget } from './github.js';
import { analyzeGitHubTarget } from './analyzer.js';

const app = express();
const port = Number(process.env.PORT || 4000);

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'RepoPolish AI API' });
});

app.post('/api/analyze', async (req, res) => {
  try {
    const target = String(req.body?.target || '').trim();

    if (!target) {
      return res.status(400).json({ error: 'Please provide a GitHub username, owner/repo, or repository URL.' });
    }

    const githubData = await fetchGitHubTarget(target);
    const analysis = await analyzeGitHubTarget(githubData);

    return res.json({ target: githubData.target, analysis });
  } catch (error) {
    const status = error.status || 500;
    return res.status(status).json({
      error: error.message || 'Unable to analyze this GitHub target.'
    });
  }
});

app.listen(port, () => {
  console.log(`RepoPolish AI API running on http://localhost:${port}`);
});
