#!/usr/bin/env node
import { scanRepo } from './extractor.js';
import { generateVizHTML } from './visualizer-ux.js';

async function main() {
  const args = process.argv.slice(2);
  const layout = args[0] || 'force';
  
  console.log('🔍 Scanning current repo...');
  const graphData = await scanRepo(process.cwd());
  const html = generateVizHTML(graphData, layout);
  
  console.log('\n📊 Open this in browser:\n');
  console.log(`<details><summary>Dependency Graph (${layout})</summary>${html}</details>`);
}

main();
