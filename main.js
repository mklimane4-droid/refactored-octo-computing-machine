const { app, BrowserWindow } = require('electron');
function create() {
  const w = new BrowserWindow({ width: 1280, height: 720, autoHideMenuBar: true, backgroundColor: '#0c120c', title: 'ARK Cubes' });
  w.maximize();
  w.loadFile('index.html');
  w.webContents.on('before-input-event', (e, i) => {
    if (i.type === 'keyDown' && i.key === 'F11') { w.setFullScreen(!w.isFullScreen()); e.preventDefault(); }
  });
}
app.whenReady().then(create);
app.on('window-all-closed', () => app.quit());
