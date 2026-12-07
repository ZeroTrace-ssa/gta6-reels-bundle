const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');

async function main() {
  const out = path.join(__dirname, 'dist');
  fs.rmSync(out, {recursive:true, force:true});
  fs.mkdirSync(out, {recursive:true});
  // Preserve existing public assets and original social-sharing portrait.
  const exclude = new Set(['dist','node_modules','package.json','package-lock.json','vercel.json','optimize-portrait.cjs']);
  for (const name of fs.readdirSync(__dirname)) {
    if (name.startsWith('.') || exclude.has(name)) continue;
    fs.cpSync(path.join(__dirname,name),path.join(out,name),{recursive:true});
  }
  for (const width of [480,800,1080]) {
    let image;
    for (const quality of [82,76,70,64,58]) {
      image = await sharp(path.join(__dirname,'portrait.png'))
        .resize({width,withoutEnlargement:true})
        .webp({quality,effort:6}).toBuffer();
      if (image.length <= 150000) break;
    }
    if (image.length > 150000) throw new Error('Portrait exceeds 150 KB budget at '+width+'px');
    fs.writeFileSync(path.join(out,'portrait-'+width+'.webp'),image);
    console.log('portrait-'+width+'.webp: '+image.length+' bytes');
  }
  if (fs.existsSync(path.join(__dirname,'icon.svg'))) {
    for (const width of [192,512]) await sharp(path.join(__dirname,'icon.svg')).resize(width,width).png().toFile(path.join(out,'icon-'+width+'.png'));
  }
  // Move small inline WebP images to cacheable files; identical avatars share one asset.
  const htmlFile = path.join(out,'index.html');
  let html = fs.readFileSync(htmlFile,'utf8');
  const seen = new Map();
  html = html.replace(/src="data:image\/webp;base64,([A-Za-z0-9+/=]+)"/g,(_,encoded)=>{
    if (!seen.has(encoded)) {
      const name='portfolio-inline-'+(seen.size+1)+'.webp';
      fs.writeFileSync(path.join(out,name),Buffer.from(encoded,'base64'));
      seen.set(encoded,name);
    }
    return 'src="'+seen.get(encoded)+'"';
  });
  fs.writeFileSync(htmlFile,html);
  console.log('index.html: '+Buffer.byteLength(html)+' bytes; extracted '+seen.size+' embedded images');
}
main().catch(error=>{console.error(error);process.exitCode=1;});
