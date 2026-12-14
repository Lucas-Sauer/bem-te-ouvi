const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  request: (opcoes) => ipcRenderer.invoke('api:request', opcoes),
  salvarArquivo: (opcoes) => ipcRenderer.invoke('arquivo:salvar', opcoes)
});
