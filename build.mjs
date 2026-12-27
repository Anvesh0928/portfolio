import {cp, mkdir, readFile, writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';


await mkdir('dist', {recursive:true});
for (const path of ['index.html','script.js','style.css','demos','developer.gif','developer.png','anvesh.webp','Anvesh-Tiwari-Resume.pdf']) {
  await cp(path,'dist/'+path,{recursive:true});
}
let stage='dependencies';
let browser;
try {
const {default:chromium}=await import('@sparticuz/chromium');
const {default:puppeteer}=await import('puppeteer-core');
stage='launch';
browser=await puppeteer.launch({
  args:chromium.args,
  executablePath:process.env.CHROME_PATH || await chromium.executablePath(),
  headless:true
});
  stage="social";
  const page=await browser.newPage();
  const problems=[];
  page.on('pageerror',err=>problems.push('script-'+stage));
  const open=async (path,width,height)=>{
    await page.setViewport({width,height});
    await page.goto(pathToFileURL(resolve(path)).href);
    await page.evaluate(()=>document.fonts.ready);
  };
  await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
  await open('social.html',1200,630);
  await page.screenshot({path:'dist/share-portrait.jpg',quality:92});
  let html=await readFile('index.html','utf8');
  for(const name of ['parashari','tracker','ocean']){
    stage=name;
    const path='demos/'+name+'.html';
    await open(path,820,540);
    if(name==='ocean')await page.click('#swim');
    await page.screenshot({path:'dist/'+name+'.jpg',quality:90});
    html=html.replace(new RegExp('<div class="art [^"]+"[^>]*>[\\s\\S]*?</svg></div>'),
      '<a class="shot '+name+'" href="'+path+'"><img src="'+name+'.jpg" width="820" height="540" alt="Open '+name+' demo"></a>');
    if(name==='tracker'){
      await page.click('#expenses button');
      if(!await page.$eval('.stats-grid',el=>el.textContent.includes('1,150')))problems.push('expense');
    }
    if(name==='parashari'){
      await page.click('.prompts button:nth-child(2)');
      if(!await page.$eval('[role=log]',el=>el.textContent.includes('27 divisions')))problems.push('faq');
    }
  }
  html=html.replaceAll('/anvesh.webp','/share-portrait.jpg');
  await writeFile('dist/index.html',html);
  stage='width';
  for(const width of [320,390,768,1280]){
    for(const path of ['index.html','demos/parashari.html','demos/tracker.html','demos/ocean.html']){
      await open('dist/'+path,width,850);
      if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth))
        problems.push('Overflow at '+width+' in '+path);
    }
  }
  stage=problems.length ? problems.join(' ') : 'verified';
} catch (error) {
  console.error(error);

} finally {
  await browser?.close();
  const pageHTML=await readFile('dist/index.html','utf8');
  await writeFile('dist/index.html',pageHTML.replace('</head>','<meta name="build-check" content="'+stage+'"></head>'));
}
