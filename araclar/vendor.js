// three.js'i (MIT), Alegreya yazı tiplerini (OFL) ve Natural Earth kıyılarını (kamu malı) node_modules'tan oyunun içine kopyalar. npm install sonrası kendiliğinden çalışır.
const fs = require("fs"), path = require("path"), kok = path.join(__dirname, ".."), k = path.join(kok, "node_modules/three"), h = path.join(kok, "www/vendor");
fs.mkdirSync(h, {recursive:true});
fs.copyFileSync(path.join(k, "build/three.module.min.js"), path.join(h, "three.module.min.js"));
fs.copyFileSync(path.join(k, "LICENSE"), path.join(h, "three-LICENSE.txt"));
console.log("three.js", JSON.parse(fs.readFileSync(path.join(k, "package.json"))).version, "hazır");
const y = path.join(kok, "node_modules/@fontsource/alegreya"), yh = path.join(h, "yazi"); fs.mkdirSync(yh, {recursive:true});
for (const a of ["latin","latin-ext"]) for (const w of [700,900]) fs.copyFileSync(path.join(y, `files/alegreya-${a}-${w}-normal.woff2`), path.join(yh, `alegreya-${a}-${w}-normal.woff2`));
fs.copyFileSync(path.join(y, "LICENSE"), path.join(yh, "Alegreya-OFL.txt")); console.log("Alegreya hazır");
const ys = path.join(kok, "node_modules/@fontsource/alegreya-sans");
for (const a of ["latin","latin-ext"]) for (const w of [500,700,800]) fs.copyFileSync(path.join(ys, `files/alegreya-sans-${a}-${w}-normal.woff2`), path.join(yh, `alegreya-sans-${a}-${w}-normal.woff2`));
fs.copyFileSync(path.join(ys, "LICENSE"), path.join(yh, "AlegreyaSans-OFL.txt")); console.log("Alegreya Sans hazır");
const wa = path.join(kok, "node_modules/world-atlas"); console.log("kıyılar:", require("./kiyi.js")(wa, path.join(h, "kiyi.bin")));
for (const l of ["LICENSE","LICENSE.md","LICENSE.txt"]) if (fs.existsSync(path.join(wa, l))) fs.copyFileSync(path.join(wa, l), path.join(h, "world-atlas-LICENSE.txt"));
