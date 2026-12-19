
const { spawn } = require('child_process');
const fs = require('fs');

const repo = 'C:/Users/Abner/Documents/mgm-producao';
const logFile = repo + '/push-bg.log';

const child = spawn('git', ['-C', repo, 'push'], {
  stdio: ['ignore', 'pipe', 'pipe']
});

let out = '';
child.stdout.on('data', d => out += d);
child.stderr.on('data', d => out += d);

child.on('close', code => {
  fs.writeFileSync(logFile, JSON.stringify({code, out, time: new Date().toISOString()}));
  process.exit(0);
});

setTimeout(() => {
  child.kill();
  fs.writeFileSync(logFile, JSON.stringify({code: -1, out: out + '
[TIMEOUT]', time: new Date().toISOString()}));
  process.exit(1);
}, 120000);
