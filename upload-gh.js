
const { execSync } = require('child_process');
const fs = require('fs');

const repo = 'Jhin1v9/mgm-producao';
const file = 'client/index.html';
const localFile = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';

// Ler o arquivo e converter pra base64
const content = fs.readFileSync(localFile, 'utf8');
const contentB64 = Buffer.from(content).toString('base64');

// Usar gh api pra fazer upload
const cmd = `gh api repos/${repo}/contents/${file} -X PUT -f message="Update index.html via gh api" -f content="${contentB64}" -f branch=main`;

try {
  const out = execSync(cmd, { encoding: 'utf8', timeout: 60000 });
  console.log('Upload OK:', out.slice(0, 200));
} catch (e) {
  console.error('Erro:', e.message.slice(0, 300));
}
