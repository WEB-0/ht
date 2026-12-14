// Compatibility launcher. The hosted editor publishes without a local service.
import { spawn } from 'node:child_process';
const editor='https://web-0.github.io/ht/';
console.log(editor);
if(process.argv.includes('--open') && process.platform==='darwin')spawn('open',[editor],{stdio:'ignore'});
