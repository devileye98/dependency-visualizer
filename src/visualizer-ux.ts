import { GraphData, Node, Edge } from './types';

export function generateVizHTML(graphData: GraphData, layout: string = 'force'): string {
  // Better layout - group files vs packages
  const fileNodes = graphData.nodes.filter(n => !n.id.startsWith('npm:'));
  const npmNodes = graphData.nodes.filter(n => n.id.startsWith('npm:'));
  
  // Position files on left, packages on right
  const fileNodesWithPos: Array<Node & {x: number; y: number}> = fileNodes.map((n, i) => ({
    ...n,
    x: 200 + Math.sin(i * 0.8) * 100,
    y: 100 + i * 35
  }));

  const npmNodesWithPos: Array<Node & {x: number; y: number}> = npmNodes.map((n, i) => ({
    ...n,
    x: 800 + Math.sin(i * 0.6) * 80,
    y: 100 + i * 25
  }));

  const allNodesWithPos = [...fileNodesWithPos, ...npmNodesWithPos];
  const svgWidth = 1000;
  const svgHeight = Math.max(600, allNodesWithPos.length * 35 + 100);

  // FIXED: Generate LINKS from edges
  const linksSvg = graphData.edges.slice(0, 50).map(edge => {
    const source = allNodesWithPos.find(n => n.id === edge.source);
    const target = allNodesWithPos.find(n => n.id === edge.target);
    
    if (!source || !target) return '';
    
    const stroke = edge.target.startsWith('npm:') ? '#e74c3c' : '#3498db'; // Red to NPM
    return `
      <line x1="${source.x}" y1="${source.y}" x2="${target.x}" y2="${target.y}" 
            stroke="${stroke}" stroke-width="2" stroke-linecap="round" 
            marker-end="url(#arrowhead)"/>
    `;
  }).join('');

  // Generate nodes SVG
  const nodesSvg = allNodesWithPos.slice(0, 30).map(node => `
    <g>
      <circle cx="${node.x}" cy="${node.y}" r="${node.id.startsWith('npm:') ? 12 : 8}" 
              fill="${node.id.startsWith('npm:') ? '#e74c3c' : '#3498db'}"
              stroke="#fff" stroke-width="2"/>
      <text x="${node.x}" y="${node.y + 4}" font-size="11" fill="#333" 
            text-anchor="middle" dominant-baseline="middle" font-weight="${node.id.startsWith('npm:') ? 'bold' : 'normal'}">
        ${node.label.length > 15 ? node.label.slice(0, 12) + '...' : node.label}
      </text>
    </g>
  `).join('');

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>DepViz - ${layout}</title>
  <style>
    * { box-sizing: border-box; }
    body { 
      font-family: -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif; 
      margin: 0; padding: 20px; background: #f8f9fa; min-height: 100vh;
    }
    .container { 
      border: 1px solid #dee2e6; border-radius: 12px; overflow: hidden; 
      background: white; box-shadow: 0 4px 12px rgba(0,0,0,0.1); 
      max-width: 1100px; margin: 0 auto;
    }
    .header { 
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
      color: white; padding: 20px; margin: 0; 
    }
    .stats { 
      padding: 15px 20px; background: #f1f3f4; color: #555; 
      font-size: 14px; border-bottom: 1px solid #dee2e6;
    }
    .svg-container { 
      padding: 20px; min-height: 600px; background: #fafbfc; text-align: center;
    }
    .main-svg { max-width: 100%; height: auto; cursor: grab; }
    .cycle-warning { color: #e74c3c; font-weight: 600; }
    .actions { 
      padding: 15px 20px; background: #f8f9fa; text-align: center;
      border-top: 1px solid #dee2e6;
    }
    .actions a { 
      display: inline-block; background: #667eea; color: white; 
      padding: 10px 20px; border-radius: 6px; text-decoration: none;
      font-size: 14px; margin: 0 5px;
    }
    .actions a:hover { background: #5a67d8; }
    .legend { padding: 10px 20px; background: #e9ecef; font-size: 12px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h2>📊 Dependency Graph (${layout})</h2>
      <div style="font-size: 14px; opacity: 0.9;">${graphData.summary}</div>
    </div>
    <div class="legend">
      🔵 Files → 🔴 NPM Packages (${fileNodes.length} files, ${npmNodes.length} packages)
      ${graphData.cycles.length ? ` | 🔄 ${graphData.cycles.length} cycles` : ''}
    </div>
    ${graphData.cycles.length ? cyclesHighlight(graphData.cycles) : '<div class="stats">✅ No circular dependencies</div>'}
    <div class="svg-container">
      <svg class="main-svg" width="${svgWidth}" height="${svgHeight}" viewBox="0 0 ${svgWidth} ${svgHeight}">
        <defs>
          <marker id="arrowhead" viewBox="-0 -5 10 10" refX="15" refY="0" 
                  orient="auto" markerWidth="6" markerHeight="6">
            <path fill="#bdc3c7" d="M0,-5L10,0L0,5"/>
          </marker>
        </defs>
        ${linksSvg}
        ${nodesSvg}
      </svg>
    </div>
    <div class="actions">
      <a href="data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(
        `<svg width="${svgWidth}" height="${svgHeight}" viewBox="0 0 ${svgWidth} ${svgHeight}">
          <defs><marker id="arrowhead" viewBox="-0 -5 10 10" refX="15" refY="0" orient="auto" markerWidth="6" markerHeight="6"><path fill="#bdc3c7" d="M0,-5L10,0L0,5"/></marker></defs>
          ${linksSvg}${nodesSvg}
        </svg>`
      )))}" download="dep-graph.svg">💾 Download SVG</a>
      <a href="#" onclick="window.print();return false;">🖨️ Print</a>
    </div>
  </div>
</body>
</html>`;
}

function cyclesHighlight(cycles: string[]): string {
  return `
    <div class="stats cycle-warning">
      <strong>🔄 Cycles detected (${cycles.length}):</strong><br>
      ${cycles.slice(0, 3).join('<br>')}
    </div>`;
}
