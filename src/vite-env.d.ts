/// <reference types="vite/client" />

declare module "*.mjs?url" {
  const src: string;
  export { src as default };
}
