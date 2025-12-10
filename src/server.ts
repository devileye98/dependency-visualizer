#!/usr/bin/env node
import express from 'express';
import cors from 'cors';
import { scanRepo } from './extractor.js';
import { generateVizHTML } from './visualizer-ux.js';

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.static('public'));

app.post('/api/visualize', async (req, res) => {
  try {
    const { layout = 'force', rootPath = process.cwd() } = req.body;
    console.log(`Scanning ${rootPath} with layout: ${layout}`);
    
    const graphData = await scanRepo(rootPath as string);
    const html = generateVizHTML(graphData, layout);
    
    res.json({ 
      visualization: html, 
      summary: graphData.summary,
      cycles: graphData.cycles 
    });
  } catch (e: any) {
    console.error('Scan error:', e);
    res.status(500).json({ error: e.message });
  }
});

app.get('/health', (req, res) => res.json({ status: 'ok' }));

const PORT = 3030;
app.listen(PORT, () => {
  console.log(`\n🚀 DepViz API running at http://localhost:${PORT}`);
  console.log(`📊 Test: curl -X POST http://localhost:${PORT}/api/visualize -H "Content-Type: application/json" -d '{}'`);
  console.log(`💡 Usage in Claude Code: POST to /api/visualize from any repo\n`);
});
