import fs from 'fs';
import path from 'path';

// Copy app HTML to root
fs.copyFileSync('index.app.html', 'index.html');
console.log('Switched to app mode');
