const strokes = {
  compass:'<circle cx="12" cy="12" r="9"/><path d="m15.8 8.2-2.1 5.5-5.5 2.1 2.1-5.5Z"/>',
  book:'<path d="M12 6c-3-2-6-2-9-1v13c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1Zm0 0v13"/>',
  menu:'<path d="M3 7h18M3 12h18M3 17h18"/>',
  close:'<path d="m5 5 14 14m0-14L5 19"/>',
  heart:'<path d="M20.1 5.8a5 5 0 0 0-7.1 0l-1 1-1-1a5 5 0 0 0-7.1 7.1l1 1L12 21l7.1-7.1 1-1a5 5 0 0 0 0-7.1Z"/>',
  leaf:'<path d="M20 3C10 3 4 5 4 13c0 3 2 6 6 6 8 0 9-8 10-16Z"/><path d="M3 21 15 9"/>',
  spark:'<path d="m12 2 2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6Z"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  feather:'<path d="M3 21 16 8m-8 8c-5-7 6-15 13-13 2 8-6 18-13 13Z"/><path d="M13 11h5"/>',
  play:'<path d="m9 6 9 6-9 6Z"/>',
  chevron:'<path d="m9 5 7 7-7 7"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
};
export function icon(name, size=20) {return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(strokes[name]||'')+'</svg>';}
export function brand() {
 const petals=Array.from({length:9},(_,i)=>'<path d="M24 7C30 10 30 18 24 24C18 18 18 10 24 7Z" transform="rotate('+i*40+' 24 24)"/>').join('');
 return '<svg viewBox="0 0 48 48" width="39" height="39" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.3"><circle cx="24" cy="24" r="21.5"/>'+petals+'<circle cx="24" cy="24" r="2" fill="currentColor"/></svg>';
}
export function chart(profiles) {
 const c=165, p=(deg,r)=>[c+Math.sin(deg*Math.PI/180)*r,c-Math.cos(deg*Math.PI/180)*r];
 const point=n=>p(n*40,108).map(x=>x.toFixed(2)).join(',');
 const ticks=Array.from({length:90},(_,i)=>{
 const a=p(i*4, i%5===0?130:133), b=p(i*4,136);
 return '<path d="M'+a.join(' ')+'L'+b.join(' ')+'"/>';
 }).join('');
 const nodes=profiles.map(t=>{
 const [x,y]=p(t.id*40,108);
 return '<a href="#type-'+t.id+'" aria-label="Type '+t.id+' · '+t.name+'"><title>'+t.name+'</title><circle class="hit-area" cx="'+x+'" cy="'+y+'" r="20"/><circle class="chart-disc" cx="'+x+'" cy="'+y+'" r="12"/><text x="'+x+'" y="'+(y+.7)+'">'+t.id+'</text></a>';
 }).join('');
 return '<svg class="sky-chart" viewBox="0 0 330 330" role="group" aria-label="Carte interactive des neuf types"><g fill="none" stroke="currentColor"><circle class="outer-orbit" cx="165" cy="165" r="147"/><circle cx="165" cy="165" r="138"/><g class="chart-ticks">'+ticks+'</g><circle cx="165" cy="165" r="125"/><circle cx="165" cy="165" r="108"/><path stroke-width="1.1" d="M'+[1,4,2,8,5,7,1].map(point).join('L')+'M'+[9,3,6,9].map(point).join('L')+'"/></g>'+nodes+'</svg>';
}
