import {$,N,desktop,el,download,notify} from './common.js';
import {items,rows,busy,lock,report,init,valid,sizes} from './files.js';
import {PDFDocument} from 'pdf-lib';
$('files').accept='.pdf,application/pdf';
$('destination').textContent=desktop?'Choose a folder when saving':'Original PDFs stay untouched';
const filename=()=>$('filename').value.trim().replace(/\.pdf$/i,'')+'.pdf';
function range(value,total){
 if(!value.trim())return Array.from({length:total},(_,i)=>i);
 const list=[];
 for(const piece of value.split(',')){
  const m=piece.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
  if(!m)return null;
  const a=Number(m[1]),b=Number(m[2]||a);
  if(a<1||b>total||a>b||list.length+b-a+1>3000)return null;
  for(let i=a;i<=b;i++)list.push(i-1)
 }
 return list
}
function summary(){
 let total=0,problem=false;
 for(const file of items){
  const pages=range(file.range,file.count);
  file.field.setAttribute('aria-invalid',String(!pages));
  file.field.style.borderColor=pages?'':'var(--danger)';
  problem||=!pages;total+=pages?.length||0;
 }
 const output=filename();
 const issue=problem?'Use page numbers like 1, 3-5 within each document.':!valid(output)||output==='.pdf'?'Choose a valid file name.':total>3000?'Select up to 3,000 pages.':'';
 $('sample').textContent=output;
 $('docs').textContent=items.length;$('pages').textContent=total;
 $('size').textContent=sizes(items.reduce((a,i)=>a+i.size,0));
 $('summary').classList.toggle('warn',!!issue);
 $('summary').textContent=issue||(items.length?'Leave a range blank to include all pages. Example: 1, 3-5':'');
 $('save').disabled=busy||!!issue||!items.length;
 $('saveLabel').textContent=items.length===1?'Save selected pages':'Merge and save'
}
function render(){
 rows(it=>{
  const box=el('div','flex'),name=el('strong','ellipsis',it.name);name.title=it.name;
  const line=el('div','row');line.style.marginTop='7px';
  const field=el('input');field.type='text';field.placeholder='All pages';field.value=it.range;
  field.style.cssText='max-width:48%;padding:6px 8px;font-size:13px';
  field.setAttribute('aria-label','Page range for '+it.name);it.field=field;
  field.oninput=()=>{it.range=field.value;summary()};
  field.onpointerdown=()=>{box.parentElement.draggable=false};
  field.onblur=()=>{box.parentElement.draggable=true};
  line.append(el('small','',it.count+(it.count===1?' page':' pages')+' · '+sizes(it.size)),field);
  box.append(name,line);return box
 },render);summary()
}
async function add(files){
 lock(true);const errors=[];
 try{
  let bytes=items.reduce((a,it)=>a+it.size,0);
  for(const f of files){
   if(bytes+f.size>150*1024*1024||items.length>=100){errors.push('Skipped '+f.name+' · 100 PDFs or 150 MB maximum');continue}
   report('Reading '+f.name+'…');
   try{
    const pdf=await PDFDocument.load(await f.arrayBuffer(),{updateMetadata:false});
    const count=pdf.getPageCount();
    if(!count||count>3000)throw Error();
    bytes+=f.size;items.push({pdf,count,name:f.name,size:f.size,range:''})
   }catch(e){errors.push(f.name+(/encrypt/i.test(e.message)?' · Unlock this PDF first.':' · Unreadable PDF or more than 3,000 pages.'))}
  }
 }finally{lock(false);render();report(errors.join('\n'),!!errors.length)}
}
$('save').onclick=async()=>{
 if(busy)return;
 lock(true);
 try{
  const dir=desktop?await N.os.showFolderDialog('Choose a destination for the merged document'):'';
  if(desktop&&!dir)return;
  report('Preparing your PDF…');
  const output=await PDFDocument.create();output.setProducer('PDF Stitch by byteGeekery');
  for(const file of items){
   const selection=range(file.range,file.count);
   const pages=await output.copyPages(file.pdf,selection);
   for(const page of pages)output.addPage(page)
  }
  const bytes=await output.save();
  if(desktop){
   const folder=dir+'/PDF Stitch '+new Date().toISOString().replace(/[:.]/g,'-');
   await N.filesystem.createDirectory(folder);
   await N.filesystem.writeBinaryFile(folder+'/'+filename(),bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength));
   report('Saved to '+folder+'/'+filename())
  }else{
   download(bytes,filename(),'application/pdf');report('Download prepared · '+sizes(bytes.length))
  }
  notify(output.getPageCount()+' pages prepared')
 }catch{report('Could not save. Try a smaller batch, check the destination or re-export any damaged PDFs.',true)}
 finally{lock(false);render()}
};
$('filename').oninput=summary;
$('reset').onclick=()=>{$('filename').value='Combined.pdf';for(const it of items)it.range='';render()};
init(add,render);
