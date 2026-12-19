
const { spawn } = require('child_process');
const fs = require('fs');

const repo = 'C:/Users/Abner/Documents/mgm-producao';
const logFile = repo + '/push.log';

const child = spawn('git', ['-C', repo, 'push'], {
  detached: true,
  stdio: ['ignore', 'pipe', 'pipe']
});

let out = '';
child.stdout.on('data', d => out += d);
child.stderr.on('data', d => out += d);
child.on('close', code => {
  fs.writeFileSync(logFile, JSON.stringify({code, out, time: new Date().toISOString()}));
});
child.unref();
console.log('push spawnado detached, pid=' + child.pid);
