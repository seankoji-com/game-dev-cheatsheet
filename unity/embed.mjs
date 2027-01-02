// From the repository root after a Unity Web build, run node unity/embed.mjs.
import {gzipSync} from 'node:zlib';
import {readFileSync,writeFileSync} from 'node:fs';
const target=new URL('../index.html',import.meta.url);
const bundle=['loader.js','framework.js','wasm','data'].map(ext=>{
  const file=new URL('Web/Build/Web.'+ext,import.meta.url);
  return gzipSync(readFileSync(file),{level:9}).toString('base64');
});
const html=readFileSync(target,'utf8');
const pattern=/(<script type="application\/octet-stream" id="unityWeb">)[^<]*/;
if(!pattern.test(html))throw Error('Missing Unity payload');
writeFileSync(target,html.replace(pattern,'$1\n'+bundle.join('\n')+'\n'));
