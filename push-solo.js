
const { spawn } = require('child_process');
const fs = require('fs');

const repo = 'C:/Users/Abner/Documents/mgm-producao';
const logFile = repo + '/push-solo.log';

// Push sozinho, loga e fecha
const child = spawn('git', ['-C', repo, 'push'], {
  stdio: ['ignore', 'pipe', 'pipe']
});

let out = '';
child.stdout.on('data', d => out += d);
child.stderr.on('data', d => out += d);

child.on('close', code => {
  fs.writeFileSync(logFile, JSON.stringify({
    code,
    out,
    time: new Date().toISOString(),
    success: code === 0
  }));
  process.exit(0); // fecha imediatamente
});

// Timeout de segurança: se travar, mata e fecha
setTimeout(() => {
  child.kill();
  fs.writeFileSync(logFile, JSON.stringify({
    code: -1,
    out: out + '\n[TIMEOUT 120s]',
    time: new Date().toISOString(),
    success: false
  }));
  process.exit(1);
}, 120000);
