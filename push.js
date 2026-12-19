
const { exec } = require('child_process');
const fs = require('fs');

const repo = 'C:/Users/Abner/Documents/mgm-producao';
const logFile = 'C:/Users/Abner/Documents/mgm-producao/push.log';

exec('git -C ' + repo + ' push 2>&1', {timeout: 120000}, (err, stdout, stderr) => {
  const result = {
    time: new Date().toISOString(),
    error: err ? String(err) : null,
    stdout: stdout,
    stderr: stderr
  };
  fs.writeFileSync(logFile, JSON.stringify(result, null, 2));
  console.log('push finalizado, log em push.log');
});
