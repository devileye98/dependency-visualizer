declare module 'dependency-graph' {
    export = DepGraphModule;
    
    interface DepGraph<T = any> {
      addNode(id: string): void;
      addDependency(from: string, to: string): void;
      dependenciesOf(id: string): string[];
      overallOrder(): string[];
    }
    
    const DepGraphModule: {
      DepGraph: new () => DepGraph;
    };
  }
  