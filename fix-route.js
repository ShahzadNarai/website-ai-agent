const fs = require('fs');
const content = fs.readFileSync('app/api/builder-preview/route.ts', 'utf8');
const lines = content.split('\n');
const fixed = lines.filter(line => {
  const t = line.trim();
  return !t.startsWith('<<<<<<<') && !t.startsWith('=======') && !t.startsWith('>>>>>>>');
});
fs.writeFileSync('app/api/builder-preview/route.ts', fixed.join('\n'), 'utf8');
console.log('Conflict markers removed!');