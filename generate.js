// Statik site üretici. Bağımlılık yok — sadece Node fs/path.
// Kullanım: node generate.js  (constants.json'u okuyup ayrı bir yerel önizleme üretir)
const fs = require("fs");
const path = require("path");

const root = __dirname;
const data = JSON.parse(fs.readFileSync(path.join(root, "constants.json"), "utf8"));
data.whatsappMessageEncoded = encodeURIComponent(data.whatsappMessage);

function render(template, vars) {
  return template.replace(/{{(\w+)}}/g, (_, key) => {
    if (!(key in vars)) throw new Error(`Eksik placeholder: ${key}`);
    return vars[key];
  });
}

for (const region of data.regions) {
  if (typeof region.slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(region.slug)) {
    throw new Error("Geçersiz bölge kısa adı");
  }
}
// Hosting serves the checked-in public/ tree, including the admin panel.
// A fresh directory prevents any run from replacing that site or an earlier preview.
const previewDir = fs.mkdtempSync(path.join(root, "legacy-preview-"));
const bolgelerDir = path.join(previewDir, "bolgeler");
fs.mkdirSync(bolgelerDir);

// Ana sayfa
const regionChips = data.regions
  .map((r) => `<a class="chip" href="/bolgeler/${r.slug}.html">${r.name}</a>`)
  .join("\n      ");
const indexTpl = fs.readFileSync(path.join(root, "templates", "index.html"), "utf8");
fs.writeFileSync(
  path.join(previewDir, "index.html"),
  render(indexTpl, { ...data, regionChips })
);

// Bölge sayfaları
const regionTpl = fs.readFileSync(path.join(root, "templates", "region.html"), "utf8");
for (const region of data.regions) {
  const html = render(regionTpl, { ...data, regionName: region.name });
  fs.writeFileSync(path.join(bolgelerDir, `${region.slug}.html`), html);
}

// Paylaşılan statikler
fs.copyFileSync(path.join(root, "style.css"), path.join(previewDir, "style.css"));
fs.copyFileSync(path.join(root, "script.js"), path.join(previewDir, "script.js"));

console.log(`Üretildi: index.html + ${data.regions.length} bölge sayfası -> ${path.basename(previewDir)}/`);
