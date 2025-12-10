export interface Node {
    id: string;
    label: string;
    x?: number;
    y?: number;
    vx?: number;
    vy?: number;
    fx?: number | null;
    fy?: number | null;
  }
  
  export interface Edge {
    source: string;
    target: string;
  }
  
  export interface GraphData {
    nodes: Node[];
    edges: Edge[];
    cycles: string[];
    summary: string;
  }
  