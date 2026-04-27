/// <reference types="vite/client" />

declare module '*.module.css' {
  const classes: { readonly [key: string]: string };
  export default classes;
}

declare module 'hot-formula-parser' {
  export class Parser {
    parse(expression: string): { result: any; error: string | null };
    on(event: string, callback: (...args: any[]) => void): void;
  }
}
