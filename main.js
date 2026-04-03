const { app, BrowserWindow } = require('electron');
const path = require('path');

function createWindow() {
  const win = new BrowserWindow({
    width: 900, // Sedikit lebih lebar agar desain liquid glass terlihat lega
    height: 700,
    // Icon: path.join(__dirname, 'icon.ico'), // Buka ini jika sudah punya file icon
    webPreferences: {
      nodeIntegration: true,    // Mengizinkan fitur Node.js di sisi client
      contextIsolation: false,   // PENTING: Harus FALSE agar fitur Edit/Hapus bisa jalan
      devTools: true,
      sandbox: false,             // Mengizinkan buka inspect element (Ctrl+Shift+I)
    }
  });

  win.loadFile('index.html');

  // Menghilangkan menu bar bawaan (File, Edit, View) agar terlihat seperti aplikasi modern
  win.setMenuBarVisibility(false); 
}

app.whenReady().then(createWindow);

// Menutup aplikasi sepenuhnya saat jendela ditutup (Standar Windows)
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});