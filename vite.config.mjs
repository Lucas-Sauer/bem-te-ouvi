import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Política de segurança aplicada só no build (o modo dev do Vite precisa de scripts inline)
const csp = {
  name: 'csp-producao',
  apply: 'build',
  transformIndexHtml: (html) =>
    html.replace(
      '</title>',
      `</title>\n    <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; media-src https: http:" />`
    )
};

export default defineConfig({
  base: './', // caminhos relativos: necessário para abrir dist/index.html dentro do Electron
  plugins: [react(), csp],
  test: { environment: 'node' }
});
