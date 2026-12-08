// Каталог напитков для облачного API: тот же js/data.js, что у магазина, отдельно для 1.5 и 2.0.
// Запуск: node cloud-api/build-seed.cjs (делает npm run deploy сам).
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'data.js'), 'utf8');
const seed = {};
for (const v of ['1.5', '2.0']) {
  seed[v] = vm.runInNewContext(src + '; JSON.parse(JSON.stringify(PRODUCTS))', { JSON, QAVersions: { current: v } });
}
fs.writeFileSync(path.join(__dirname, 'src', 'seed.json'), JSON.stringify(seed));
console.log('seed:', Object.entries(seed).map(([v, p]) => `${v} → ${p.length}`).join(', '));
