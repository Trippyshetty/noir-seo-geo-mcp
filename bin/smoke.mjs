import { spawn } from 'node:child_process';
const proc = spawn(process.execPath, ['./bin/server.mjs'], { stdio: ['pipe', 'pipe', 'inherit'] });
let buf = '';
proc.stdout.on('data', (chunk) => {
  buf += chunk.toString();
  if (buf.includes('"tools"')) {
    console.log('MCP smoke check passed.');
    proc.kill();
    process.exit(0);
  }
});
proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} }) + '\n');
proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} }) + '\n');
setTimeout(() => { proc.kill(); process.exit(1); }, 5000);
