import { spawn } from 'child_process';

console.log('Testing MCP Coqui TTS Server...\n');

const server = spawn('node', ['index.js']);

let output = '';
let errorOutput = '';

server.stdout.on('data', (data) => {
  output += data.toString();
});

server.stderr.on('data', (data) => {
  errorOutput += data.toString();
  if (errorOutput.includes('Coqui TTS MCP server running on stdio')) {
    console.log('✓ Server started successfully');
    console.log('✓ Ready to receive MCP commands');
    server.kill();
    process.exit(0);
  }
});

server.on('error', (err) => {
  console.error('✗ Failed to start server:', err.message);
  process.exit(1);
});

setTimeout(() => {
  console.log('✗ Server did not start within 3 seconds');
  console.log('stderr:', errorOutput);
  console.log('stdout:', output);
  server.kill();
  process.exit(1);
}, 3000);