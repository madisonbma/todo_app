const { app, BrowserWindow, screen, ipcMain } = require('electron/main')

const path = require('node:path')

//array of windows so we can open multiple pages
let windows = []

function createWindow() {
  const {screen_w, screen_h} = screen.getPrimaryDisplay().workAreaSize;
  
  const win = new BrowserWindow({
    width: 400,
    height: 600,
    x: screen_w - 420,
    y: 20,
    frame: false, //gets rid of frame with menu and X
    //transparent: true, //gets rid of white background
    //alwaysOnTop: true, //forces to the top always
    //skipTaskbar: true, //won't show electron in the taskbar
    resizable: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js')
    }
  });


  win.webContents.openDevTools();


  win.loadFile('renderer/index.html')
  windows.push(win)

  //remove the win from the array if it's closed
  win.on('closed', () => {
    windows = windows.filter(w => w !== win)
  })

  return win;

}

//for mac, will open a window when requested
app.whenReady().then(() => {
  ipcMain.handle('ping', () => 'pong')
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

//for PC, will close the program when tabs closed
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
});


ipcMain.handle('create-new-page', () => {
  const newWin = createWindow();
  const currentCount = windows.length;
  
  // Offset each new window
  const { width } = screen.getPrimaryDisplay().workAreaSize;
  newWin.setPosition(width - (420 * currentCount), 20);
  
  return { success: true, windowId: newWin.id };
});

//make sure a window closes when user closes it
ipcMain.handle('close-window', (event) => {
  const win = BrowserWindow.fromWebContents(event.sender);
  if (win) {
    win.close();
  }
});