import {cp, mkdir, readFile, writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import chromium from '@sparticuz/chromium';
import puppeteer from 'puppeteer-core';

await mkdir('dist', {recursive:true});
for (const path of ['index.html','script.js','style.css','demos','ProfilePhoto.jpeg','Anvesh-Tiwari-Resume.pdf']) {
  await cp(path,'dist/'+path,{recursive:true});
}
const browser=await puppeteer.launch({
  args:chromium.args,
  executablePath:process.env.CHROME_PATH || await chromium.executablePath(),
  headless:true
});
try {
  const page=await browser.newPage();
  const problems=[];
  page.on('pageerror',err=>problems.push(err.message));
  const open=async (path,width,height)=>{
    await page.setViewport({width,height});
    await page.goto(pathToFileURL(resolve(path)).href);
    await page.evaluate(()=>document.fonts.ready);
  };
  await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
  await open('social.html',1200,630);
  await page.screenshot({path:'dist/share.jpg',quality:92});
  let html=await readFile('index.html','utf8');
  for(const name of ['parashari','tracker','ocean']){
    const path='demos/'+name+'.html';
    await open(path,820,540);
    if(name==='ocean')await page.click('#swim');
    await page.screenshot({path:'dist/'+name+'.jpg',quality:90});
    html=html.replace(new RegExp('<div class="art [^"]+"[^>]*>[\\s\\S]*?</svg></div>'),
      '<a class="shot '+name+'" href="'+path+'"><img src="'+name+'.jpg" width="820" height="540" alt="Open '+name+' demo"></a>');
    if(name==='tracker'){
      await page.click('#expenses button');
      if(!await page.$eval('.stats-grid',el=>el.textContent.includes('1,150')))throw Error('Expense update failed');
    }
    if(name==='parashari'){
      await page.click('.prompts button:nth-child(2)');
      if(!await page.$eval('[role=log]',el=>el.textContent.includes('27 divisions')))throw Error('FAQ failed');
    }
  }
  html=html.replaceAll('/ProfilePhoto.jpeg','/share.jpg');
  await writeFile('dist/index.html',html);
  for(const width of [320,390,768,1280]){
    for(const path of ['index.html','demos/parashari.html','demos/tracker.html','demos/ocean.html']){
      await open('dist/'+path,width,850);
      if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))
        problems.push('Overflow at '+width+' in '+path);
    }
  }
  if(problems.length)throw Error(problems.join(', '));
} finally {
  await browser.close();
}
