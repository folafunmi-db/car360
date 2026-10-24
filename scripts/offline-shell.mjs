import {readdir,readFile,writeFile,stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
export async function prepareOfflineShell({projectDir=root,distDir=path.join(projectDir,'.next')}={}){
 const directory=path.join(path.resolve(projectDir,distDir),'static'),shellFiles=[];
 async function walk(dir){for(const entry of await readdir(dir,{withFileTypes:true})){const file=path.join(dir,entry.name);if(entry.isDirectory())await walk(file);else if(/\.(js|css|woff2?)$/.test(entry.name))shellFiles.push({url:'/_next/static/'+path.relative(directory,file).split(path.sep).join('/'),bytes:(await stat(file)).size});}}
 await walk(directory);
 const file=path.join(projectDir,'public/offline-manifest.json'),manifest=JSON.parse(await readFile(file,'utf8'));
 manifest.shellFiles=shellFiles.sort((a,b)=>a.url.localeCompare(b.url));
 await writeFile(file,JSON.stringify(manifest));
 console.log(`Prepared ${shellFiles.length} app files for reliable offline startup.`);
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))prepareOfflineShell().catch(error=>{console.error(error);process.exitCode=1;});
