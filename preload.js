const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  createNewPage: () => ipcRenderer.invoke('create-new-page'),
  closeWindow: () => ipcRenderer.invoke('close-window')
});