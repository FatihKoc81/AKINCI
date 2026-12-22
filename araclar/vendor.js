// three.js'i (MIT) ve Alegreya yazı tipini (OFL) node_modules'tan oyunun içine kopyalar. npm install sonrası kendiliğinden çalışır.
const fs = require("fs"), path = require("path"), kok = path.join(__dirname, ".."), k = path.join(kok, "node_modules/three"), h = path.join(kok, "www/vendor");
fs.mkdirSync(h, {recursive:true});
fs.copyFileSync(path.join(k, "build/three.module.min.js"), path.join(h, "three.module.min.js"));
fs.copyFileSync(path.join(k, "LICENSE"), path.join(h, "three-LICENSE.txt"));
console.log("three.js", JSON.parse(fs.readFileSync(path.join(k, "package.json"))).version, "hazır");
const y = path.join(kok, "node_modules/@fontsource/alegreya"), yh = path.join(h, "yazi"); fs.mkdirSync(yh, {recursive:true});
for (const a of ["latin","latin-ext"]) for (const w of [700,900]) fs.copyFileSync(path.join(y, `files/alegreya-${a}-${w}-normal.woff2`), path.join(yh, `alegreya-${a}-${w}-normal.woff2`));
fs.copyFileSync(path.join(y, "LICENSE"), path.join(yh, "Alegreya-OFL.txt")); console.log("Alegreya hazır");
