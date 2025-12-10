#!/usr/bin/env node
import { error } from 'console';
import { scanRepo } from './extractor.js';
import { generateVizHTML } from './visualizer-ux.js';

console.log('DepViz MCP Server running...');

process.stdin.setEncoding('utf8');
let buffer = '';

process.stdin.on('data', (chunk: string) => {
  buffer += chunk;
  
  if (buffer.includes('\n')) {
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';
    
    for (const line of lines) {
      try {
        const request = JSON.parse(line);
        handleRequest(request);
      } catch (e) {
        // Ignore malformed lines
      }
    }
  }
});

async function handleRequest(request: any) {
  if (request.method === 'tools/call' && request.params.name === 'visualize_deps') {
    const { layout = 'force' } = request.params.arguments;
    
    try {
      const graphData = await scanRepo(process.cwd());
      const html = generateVizHTML(graphData, layout);
      
      const response = {
        jsonrpc: '2.0',
        id: request.id,
        result: {
          content: [{
            type: 'text',
            text: `📊 Dependency visualization generated:\n\n${html}`
          }]
        }
      };
      process.stdout.write(JSON.stringify(response) + '\n');
    } catch (e) {
      process.stdout.write(JSON.stringify({
        jsonrpc: '2.0',
        id: request.id,
        error: { code: -32603, message: error.name }
      }) + '\n');
    }
  }
}
