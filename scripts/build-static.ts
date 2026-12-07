import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { builder, messageCard, escapeHtml } from "../src/static/templates";

const root = resolve(import.meta.dir, '..');
const out = join(root, 'dist');
const pageIds = ['home','longsleeves','hooded-longsleeves','tshirts','buffs','fabrics','printing','sizes','future-items','privacy','consent'];
const products: Record<string,string> = { longsleeves: 'Лонгсливы', 'hooded-longsleeves': 'Лонгсливы с капюшоном', tshirts: 'Футболки', buffs: 'Бафы', fabrics: 'Подбор ткани / материала', printing: 'Принт / логотипы на изделие', sizes: 'Размеры / посадка', 'future-items': 'Готовые идеи / принты и мерч' };
const template = async (name: string) => (await readFile(join(root, 'src/components', name + '.vue'), 'utf8')).split('<template>')[1].split('</template>')[0].trim();
function staticHeader(source: string) {
  return source
    .replaceAll(':href="contactHref"', 'href="#contact"')
    .replace(/:src="asset\('([^']+)'\)"/g, 'src="$1"')
    .replace(/\s+(?:ref|:[\w-]+|@[\w.-]+)="[^"]*"/g, '')
    .replace(/class="mobile-menu"/g, 'class="mobile-menu" hidden inert')
    .replace(/class="burger"/g, 'class="burger" aria-label="Открыть меню" aria-expanded="false"');
}
const homeHeader = staticHeader(await template('HomeHeader'));
const pageHeader = staticHeader(await template('PageHeader'));
const footer = await template('SiteFooter');
let contact = await template('ContactSection');
contact = contact
  .replace(':href="messageLink(\'telegram\', text)"', 'href="https://t.me/vkspb" data-channel="telegram"')
  .replace(':href="`tel:${contacts.phone}`"', 'href="tel:+79219526410"')
  .replace(':href="`mailto:${contacts.email}`"', 'href="mailto:mail@vkspb.info"')
  .replace(/\s+@click="[^"]*"/g, '')
  .replace('<OrderMessage :config="config" />', messageCard());

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
await cp(join(root, 'public'), out, { recursive: true });
await mkdir(join(out, 'css'), { recursive: true });
await mkdir(join(out, 'js'), { recursive: true });
for (const name of ['fonts','home','pages','order','quiz','updates','legal']) {
  let css = await readFile(join(root, 'src/styles', name + '.css'), 'utf8');
  css = css.replace(/url\(["']?\/fonts\//g, 'url("../fonts/');
  await writeFile(join(out, 'css', name + '.css'), css);
}
const build = await Bun.build({ entrypoints: [join(root,'src/static/site.ts')], outdir: join(out,'js'), naming: 'site.js', target: 'browser', format: 'iife', minify: false,
  define: { 'import.meta.env.VITE_METRIKA_ID': JSON.stringify('') }
});
if (!build.success) throw new Error(build.logs.join('\n'));
for (const id of pageIds) {
  const file = id === 'home' ? 'index' : id;
  const legal = ['privacy','consent'].includes(id);
  const shell = await readFile(join(root, file + '.html'), 'utf8');
  let head = shell.split('<head>')[1].split('</head>')[0].replaceAll('%BASE_URL%', '');
  // The downloaded package is meant for the original domain and works in a subfolder too.
  head = head.replaceAll('https://anelime.github.io/Trekki-store-v2/', 'https://trekki.store/');
  head += ['fonts', id === 'home' ? 'home' : 'pages', 'order', ...(id === 'home' ? ['quiz'] : ['updates']), 'legal'].map(name => `\n<link rel="stylesheet" href="css/${name}.css">`).join('');
  let content = await readFile(join(root,'src/content', id + '.html'), 'utf8');
  content = content.replace('<!--ORDER_BUILDER-->', builder());
  // Content, links and images are fully present in HTML; scripts only enhance controls.
  const header = legal ? pageHeader.replaceAll('href="#contact"', 'href="index.html#contact"') : id === 'home' ? homeHeader : pageHeader;
  const html = `<!doctype html>\n<html lang="ru">\n<head>${head}\n<script defer src="js/site.js"></script>\n</head>\n<body id="top" data-page="${id}"${products[id] ? ` data-product="${escapeHtml(products[id])}"` : ''}>\n<a class="skip-link" href="#main">Пропустить к содержимому</a>\n${header}\n<main id="main">\n${content}\n${legal ? '' : contact}\n</main>\n${footer}\n</body>\n</html>\n`;
  if (/v-if=|v-for=|v-html=|:[\w-]+=|@click=|id="app"/.test(html)) throw new Error('Unresolved application template in ' + file);
  await writeFile(join(out, file + '.html'), html);
}
// Review is a separate client note; the client archive contains the site itself.
console.log(`Static site: ${pageIds.length} complete HTML pages, css/, js/, assets/, fonts/.`);
