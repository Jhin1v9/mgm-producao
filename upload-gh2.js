
const { execSync } = require('child_process');
const fs = require('fs');

const repo = 'Jhin1v9/mgm-producao';
const file = 'client/index.html';
const localFile = 'C:/Users/Abner/Documents/mgm-producao/client/index.html';
const jsonFile = 'C:/Users/Abner/Documents/mgm-producao/upload.json';

// Ler o arquivo e converter pra base64
const content = fs.readFileSync(localFile, 'utf8');
const contentB64 = Buffer.from(content).toString('base64');

// Criar JSON temporário
const json = {
  message: 'Update index.html via gh api',
  content: contentB64,
  branch: 'main'
};
fs.writeFileSync(jsonFile, JSON.stringify(json));

// Usar gh api com --input
const cmd = `gh api repos/${repo}/contents/${file} -X PUT --input ${jsonFile}`;

try {
  const out = execSync(cmd, { encoding: 'utf8', timeout: 60000, maxBuffer: 10 * 1024 * 1024 });
  console.log('Upload OK:', out.slice(0, 200));
} catch (e) {
  console.error('Erro:', e.message.slice(0, 300));
}
