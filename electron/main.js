// Invólucro desktop: abre a janela, carrega o build do React e faz as chamadas HTTP.
const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const fs = require('fs/promises');
const path = require('path');

const API_BASE = 'https://bem-te-ouvi-steel.vercel.app';
const TIMEOUT_MS = 8000;

// A interface pede, o processo principal chama a API (sem problemas de CORS)
ipcMain.handle('api:request', async (_evento, { method, path: rota, body }) => {
  try {
    const resposta = await fetch(API_BASE + rota, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(TIMEOUT_MS)
    });
    const texto = await resposta.text();
    let dados = null;
    try { dados = texto ? JSON.parse(texto) : null; } catch { /* resposta sem JSON */ }
    return { ok: resposta.ok, status: resposta.status, dados };
  } catch (erro) {
    return { ok: false, status: 0, erro: erro.message };
  }
});

// Abre a janela "Salvar como" do sistema e grava o arquivo escolhido
ipcMain.handle('arquivo:salvar', async (evento, { nomeSugerido, conteudo }) => {
  const janela = BrowserWindow.fromWebContents(evento.sender);
  const { canceled, filePath } = await dialog.showSaveDialog(janela, {
    defaultPath: nomeSugerido,
    filters: [{ name: 'Planilha CSV', extensions: ['csv'] }]
  });
  if (canceled || !filePath) return { ok: false, cancelado: true };
  try {
    await fs.writeFile(filePath, conteudo, 'utf8');
    return { ok: true, caminho: filePath };
  } catch (erro) {
    return { ok: false, erro: erro.message };
  }
});

function criarJanela() {
  const janela = new BrowserWindow({
    width: 1100,
    height: 760,
    minWidth: 420,
    minHeight: 600,
    title: 'Bem-te-ouvi',
    icon: path.join(__dirname, 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });
  janela.removeMenu();

  if (process.env.VITE_DEV_SERVER_URL) {
    janela.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    janela.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

app.whenReady().then(() => {
  criarJanela();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) criarJanela();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
