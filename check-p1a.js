
const fs = require('fs');
const s = fs.readFileSync('C:/Users/Abner/Documents/mgm-producao/client/index.html', 'utf8');
console.log('tem filtro owner:', s.includes("u.role!=='owner'"));
console.log('tem publicos:', s.includes('const publicos='));
console.log('tem lembrados:', s.includes('tasukete_lembrados'));
