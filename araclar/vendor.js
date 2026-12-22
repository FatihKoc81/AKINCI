// three.js'i (MIT) node_modules'tan oyunun içine kopyalar. npm install sonrası kendiliğinden çalışır.
const fs = require("fs"), path = require("path"), kok = path.join(__dirname, ".."), k = path.join(kok, "node_modules/three"), h = path.join(kok, "www/vendor");
fs.mkdirSync(h, {recursive:true});
fs.copyFileSync(path.join(k, "build/three.module.min.js"), path.join(h, "three.module.min.js"));
fs.copyFileSync(path.join(k, "LICENSE"), path.join(h, "three-LICENSE.txt"));
console.log("three.js", JSON.parse(fs.readFileSync(path.join(k, "package.json"))).version, "hazır");
