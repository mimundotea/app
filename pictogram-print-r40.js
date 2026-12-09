/* Mi Mundo TEA R70.41 — local A4 pictogram printing */
(() => {
  'use strict';
  const tr=(es,en)=>r42T(es,en), limit=120, pageSize=24;
  const layouts={large:[2,3],normal:[3,4],small:[4,5]};
  const el=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;return n;};
  const norm=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const label=w=>r30Text(w.word);
  const unique=items=>[...new Map(items.filter(Boolean).map(w=>[String(w.id),w])).values()];
  function source(kind){
    if(kind==='catalog'){
      if(!adult||!r14Allowed()||!document.querySelector('#catalogConsent')?.checked)return null;
      const rows=catalogResults.filter(r14Safe);
      return {items:rows.map(r17Word),visible:rows.slice(catalogPage*18,catalogPage*18+18).map(r17Word)};
    }
    if(screen!=='talk'||role!=='child'||!r48Workspace())return null;
    if(r62Category===R17_CAT&&r17Enabled()){
      const rows=r17Matches();
      return {items:rows.map(r17Word),visible:rows.slice(r17Page*24,r17Page*24+24).map(r17Word)};
    }
    const all=unique([...r62Core(),...allWords()]);
    const visible=r62Slots().slots.filter(w=>w&&all.some(a=>a.id===w.id));
    return {items:all,visible};
  }
  function graphic(w,doc=document){
    const t=document.createElement('template');
    t.innerHTML=String(w.id).startsWith('library-')?r17Image(w):image(w);
    const im=t.content.querySelector('img');
    const span=t.content.querySelector('.emoji');
    if(im){
      const out=doc.createElement('img');
      out.src=new URL(typeof r58LocalImage==='function'?r58LocalImage(im.getAttribute('src')):im.getAttribute('src'),document.baseURI).href;
      out.alt=label(w);out.loading='eager';out.decoding='async';out.referrerPolicy='no-referrer';
      // Only credit the resources actually used by this image.
      const actual=w.rPicSource||w;
      if(actual.catalogId||String(actual.id).startsWith('library-')||t.content.querySelector('.catalog-attribution')||/^https:\/\/static\.arasaac\.org\//i.test(out.src))out.dataset.credit='arasaac';
      else if(/(?:\/pic-[a-zA-Z0-9_-]+\.png|\/media\/pictogramas-r53\/[a-zA-Z0-9_-]+\.png)(?:[?#]|$)/i.test(out.src))out.dataset.credit='noto';

      return out;
    }
    const out=doc.createElement('span');out.className='print-emoji';out.textContent=span?.textContent||w.icon||label(w);return out;
  }
  function printSheet(items,layout,withLabels){
    if(!items.length)return;
    const win=window.open('','_blank');
    if(!win){alert(tr('Permite las ventanas emergentes para abrir la hoja de impresión.','Allow pop-ups to open the print sheet.'));return;}
    try {
      win.opener=null;
      const d=win.document;d.title=tr('Mi Mundo TEA — Pictogramas','Mi Mundo TEA — Pictograms');d.documentElement.lang=r30Lang;
      d.body.replaceChildren();d.head.querySelectorAll('style').forEach(n=>n.remove());
      const style=d.createElement('style');style.textContent=PRINT_CSS;d.head.append(style);
      const node=(tag,txt,cls)=>{const n=d.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;return n;};
      const top=node('div',null,'print-controls'),go=node('button',tr('Imprimir / Guardar como PDF','Print / Save as PDF')),state=node('span',tr('Cargando imágenes…','Loading images…'));
      go.disabled=true;go.addEventListener('click',()=>win.print());top.append(go,state);d.body.append(top);
      const [cols,rows]=layouts[layout]||layouts.normal,capacity=cols*rows, pages=Math.ceil(items.length/capacity), jobs=[];
      for(let p=0;p<pages;p++){
        const section=node('section',null,'print-page'), head=node('header',null,'print-head');
        head.append(node('strong','Mi Mundo TEA'),node('span',tr('Pictogramas','Pictograms')+' · '+(p+1)+' / '+pages));section.append(head);
        const grid=node('div',null,'print-grid'), credits=new Set();
        grid.style.setProperty('--cols',cols);grid.style.setProperty('--rows',rows);
        for(const w of items.slice(p*capacity,(p+1)*capacity)){
          const card=node('div',null,'print-card'), visual=node('div',null,'print-visual'), g=graphic(w,d);
          if(g.dataset.credit)credits.add(g.dataset.credit);
          visual.append(g);card.append(visual);
          if(withLabels)card.append(node('div',label(w),'print-label'));
          if(g.tagName==='IMG'){
            jobs.push(new Promise(resolve=>{
              let done=false;const finish=ok=>{if(done)return;done=true;clearTimeout(timer);if(!ok){const missing=node('span',tr('Imagen no disponible','Image unavailable'),'print-missing');g.replaceWith(missing);}resolve(ok);};
              const timer=setTimeout(()=>finish(false),12000);
              g.addEventListener('load',()=>finish(true),{once:true});g.addEventListener('error',()=>finish(false),{once:true});
              if(g.complete)finish(g.naturalWidth>0);
            }));
          }
          grid.append(card);
        }
        const footer=node('footer',null,'print-credit');
        footer.append(node('strong',tr('Desarrollado por Alejandro Silva','Developed by Alejandro Silva'),'print-author'));
        const attribution=[];
        if(credits.has('arasaac'))attribution.push('ARASAAC · Sergio Palao · Gobierno de Aragón · CC BY-NC-SA 4.0 · arasaac.org/terms-of-use');
        if(credits.has('noto'))attribution.push('Noto Emoji · Google · Apache 2.0 · apache.org/licenses/LICENSE-2.0');
        if(attribution.length)footer.append(node('div',attribution.join(' | '),'print-license'));
        section.append(grid,footer);d.body.append(section);
      }
      Promise.all(jobs).then(results=>{if(win.closed)return;const failures=results.filter(x=>!x).length;state.textContent=failures?tr('Imágenes no disponibles: ','Unavailable images: ')+failures+'. '+tr('Puedes volver y reintentar.','You can go back and retry.'):tr('Listo. Selecciona Guardar como PDF en el cuadro de impresión.','Ready. Select Save as PDF in the print dialog.');go.disabled=false;});
      win.focus();
    }catch(e){win.close();alert(tr('No se pudo preparar la hoja de impresión.','Could not prepare the print sheet.'));}
  }
  const PRINT_CSS=`@page{size:A4 portrait;margin:12mm}
  *{box-sizing:border-box}body{margin:0;background:#edf1f2;color:#182e38;font:15px Arial,sans-serif}
  .print-controls{position:sticky;top:0;display:flex;gap:14px;align-items:center;flex-wrap:wrap;background:white;padding:14px;z-index:1;border-bottom:1px solid #ccd6d8}
  .print-controls button{font:600 15px Arial;padding:12px 18px;border:1px solid #126c70;background:#126c70;color:white;border-radius:8px;cursor:pointer}.print-controls button:disabled{opacity:.6}
  .print-page{width:186mm;min-height:270mm;margin:12px auto;background:white;padding:0;display:flex;flex-direction:column;box-shadow:0 1px 8px #0002;break-after:page;page-break-after:always}
  .print-head{display:flex;justify-content:space-between;gap:10px;align-items:center;border-bottom:1px solid #a3b1b5;padding:0 0 3mm;height:12mm;flex:none}.print-head strong{font-size:16pt}.print-head span{font-size:10pt}
  .print-grid{display:grid;grid-template-columns:repeat(var(--cols),minmax(0,1fr));grid-template-rows:repeat(var(--rows),minmax(0,1fr));gap:2.5mm;height:239mm;padding:3mm 0;flex:none}
  .print-card{display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:0;min-height:0;border:1px dashed #738489;padding:2mm;break-inside:avoid}
  .print-visual{min-height:0;min-width:0;width:100%;flex:1;display:flex;align-items:center;justify-content:center;overflow:hidden}
  .print-visual img{display:block;max-width:100%;max-height:100%;width:100%;height:100%;object-fit:contain}
  .print-emoji{font-size:36pt;text-align:center;line-height:1.15}.print-label{flex:none;text-align:center;font-size:12pt;font-weight:600;line-height:1.15;overflow-wrap:anywhere;max-width:100%;padding-top:1mm}.print-missing{font-size:10pt;text-align:center}
  .print-credit{border-top:1px solid #a3b1b5;padding-top:2mm;min-height:12mm;line-height:1.25;text-align:center}.print-author{display:block;font-size:11pt;font-weight:700}.print-license{font-size:7pt;margin-top:1mm;overflow-wrap:anywhere;color:#45545b}
  .print-page:last-child{break-after:auto;page-break-after:auto}
  @media print{body{background:white;color:#111}.print-controls{display:none!important}.print-page{margin:0;width:auto;min-height:0;box-shadow:none}.print-emoji{print-color-adjust:exact;-webkit-print-color-adjust:exact}}
  @media screen and (max-width:750px){.print-page{margin:8px 0}}`;
  function open(kind){
    if(document.getElementById('r40PrintDialog'))return;
    const src=source(kind);if(!src){alert(tr('Abre el tablero o habilita la biblioteca antes de imprimir.','Open the board or enable the library before printing.'));return;}
    const items=unique(src.items),selected=new Map(unique(src.visible).slice(0,limit).map(w=>[String(w.id),w]));
    const d=el('dialog',null,'r40-print-dialog');d.id='r40PrintDialog';d.setAttribute('data-r30-preserve','');d.setAttribute('aria-labelledby','r40PrintTitle');
    const header=el('div',null,'r40-print-head'),h=el('h2',tr('Imprimir pictogramas','Print pictograms'));h.id='r40PrintTitle';const close=el('button','×','outline');close.type='button';close.setAttribute('aria-label',tr('Cerrar','Close'));close.onclick=()=>d.close();header.append(h,close);
    const search=el('input');search.type='search';search.placeholder=tr('Buscar pictograma…','Search pictogram…');search.setAttribute('aria-label',search.placeholder);
    const layout=el('select');layout.setAttribute('aria-label',tr('Tamaño de tarjetas','Card size'));for(const [v,es,en] of [['large','Grandes · 6 por hoja','Large · 6 per sheet'],['normal','Medianas · 12 por hoja','Medium · 12 per sheet'],['small','Pequeñas · 20 por hoja','Small · 20 per sheet']]){const o=el('option',tr(es,en));o.value=v;layout.append(o);}layout.value='normal';
    const opts=el('div',null,'r40-print-tools'), check=el('input');check.type='checkbox';check.checked=true;const checkLabel=el('label');checkLabel.append(check,document.createTextNode(tr(' Incluir palabras',' Include words')));opts.append(layout,checkLabel);
    const desc=el('p',tr('Selecciona las tarjetas. La selección se conserva al buscar o cambiar de página.','Choose cards. Your selection stays when searching or changing pages.'));
    const toolbar=el('div',null,'r40-print-tools'), all=el('button',tr('Seleccionar página','Select page'),'outline'),clear=el('button',tr('Limpiar selección','Clear selection'),'outline'),status=el('span');status.setAttribute('aria-live','polite');toolbar.append(all,clear,status);
    const grid=el('div',null,'r40-print-grid'),paging=el('div',null,'r40-print-tools'),prev=el('button','‹','outline'),next=el('button','›','outline'),pageLabel=el('span');prev.setAttribute('aria-label',tr('Anterior','Previous'));next.setAttribute('aria-label',tr('Siguiente','Next'));paging.append(prev,pageLabel,next);
    const foot=el('div',null,'r40-print-foot'),go=el('button',tr('Imprimir / Guardar PDF','Print / Save PDF'),'primary');foot.append(go);
    for(const b of [all,clear,prev,next,go])b.type='button';
    let page=0,visible=[];
    function count(){status.textContent=selected.size+' / '+limit+' '+tr('seleccionados','selected');go.disabled=!selected.size;}
    function draw(){
      const q=norm(search.value),filtered=items.filter(w=>norm(label(w)+' '+w.word+' '+(w.cat||'')).includes(q)),n=Math.max(1,Math.ceil(filtered.length/pageSize));page=Math.max(0,Math.min(page,n-1));visible=filtered.slice(page*pageSize,(page+1)*pageSize);grid.replaceChildren();
      for(const w of visible){
        const card=el('label',null,'r40-print-option'),cb=el('input');cb.type='checkbox';cb.checked=selected.has(String(w.id));const v=el('div',null,'r40-print-thumb');v.append(graphic(w));card.append(cb,v,el('strong',label(w)));cb.onchange=()=>{if(cb.checked&&selected.size>=limit){cb.checked=false;return;}if(cb.checked)selected.set(String(w.id),w);else selected.delete(String(w.id));count();};grid.append(card);
      }
      if(!visible.length)grid.append(el('p',tr('No se encontraron tarjetas.','No cards found.')));
      pageLabel.textContent=(page+1)+' / '+n;prev.disabled=page===0;next.disabled=page>=n-1;count();
    }
    search.oninput=()=>{page=0;draw();};prev.onclick=()=>{page--;draw();};next.onclick=()=>{page++;draw();};
    all.onclick=()=>{for(const w of visible){if(selected.size>=limit)break;selected.set(String(w.id),w);}draw();};clear.onclick=()=>{selected.clear();draw();};
    const owner=r42Session,profile=P().id;
    go.onclick=()=>{if(r42Session!==owner||P().id!==profile||!source(kind)){d.close();return;}printSheet([...selected.values()],layout.value,check.checked);};
    d.append(header,desc,search,opts,toolbar,grid,paging,foot);document.body.append(d);d.addEventListener('close',()=>d.remove(),{once:true});draw();d.showModal();
  }
  document.addEventListener('click',e=>{const b=e.target.closest?.('[data-r40-print]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();open(b.dataset.r40Print);},true);
})();
