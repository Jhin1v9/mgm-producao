
const s = require('fs').readFileSync('C:/Users/Abner/Documents/mgm-producao/console.txt','utf8');
const limpo = s.replace(/[^ -~ -ÿ]/g,'.');
const urls = limpo.match(/https?:\/\/[^\s"'<>]+/g) || [];
console.log('URLS:');
urls.filter(u=>/supabase|github|localhost/i.test(u)).forEach(u=>console.log(u));
console.log('---TEXTO---');
console.log(limpo.replace(/\./g,'').slice(0,900));
