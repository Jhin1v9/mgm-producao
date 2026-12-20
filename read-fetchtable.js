
const fs = require('fs');
const s = fs.readFileSync('C:/Users/Abner/Documents/mgm-producao/tasukete-vue/src/lib/supabase.js', 'utf8');
const i = s.indexOf('export const fetchTable');
console.log(s.slice(i, i + 500));
