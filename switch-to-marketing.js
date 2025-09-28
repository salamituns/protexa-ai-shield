import fs from 'fs';
import path from 'path';

// Copy marketing HTML to root
fs.copyFileSync('index.marketing.html', 'index.html');
console.log('Switched to marketing mode');
