declare module 'tree-sitter' {
    export default class TreeSitter {
      constructor();
      setLanguage(language: Language): void;
      parse(source: string | Uint8Array): Tree;
    }
  
    export interface Language {}
    export interface Tree {}
    export class Query {
      constructor(language: Language, source: string);
      matches(node: SyntaxNode): QueryMatch[];
    }
    export interface QueryMatch {
      captures: Capture[];
    }
    export interface Capture {
      name: string;
      node: SyntaxNode;
    }
    export interface SyntaxNode {
      startIndex: number;
      endIndex: number;
      text: string;
      rootNode: SyntaxNode;
    }
  }
  