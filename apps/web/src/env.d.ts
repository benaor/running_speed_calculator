// Ambient declarations for non-code asset imports handled by Bun's bundler.

declare module "*.css" {
  const content: string;
  export default content;
}

declare module "*.svg" {
  const content: string;
  export default content;
}
