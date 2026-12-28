/* the pages of the interactive PDF and the lab manual, then the way in */
const PD=[['Interactive PDF','q','p8','pdf/Jam-Jelly-Module-1-Interactive-PDF.pdf'],['Lab manual','u','p9','pdf/Jam-Jelly-Module-1-Lab-Manual.pdf']];
async function book(i,n=0){Main.className='full';const L=D.bk[0][i].p;Ttl.textContent='Module 1: '+PD[i][0];rail();Nx.classList.add('hid');const l=layer('','bv '+PD[i][1]),g=el('img','pg','',l),d=el('div','bn','',l),b=el('button','btn alt','Back',d),c=el('span','','',d),f=el('button','btn','Next page',d),a=el('a','btn alt pdf of','Open the PDF',d);a.target='_blank';a.rel='noopener';
 const show=()=>{g.src=`img/${L[n]}.webp`;g.alt=`Page ${n+1}`;c.textContent=`${n+1} of ${L.length}`;b.disabled=n===0;f.disabled=n===L.length-1};show();b.disabled=f.disabled=true;b.onclick=()=>{n--;show()};f.onclick=()=>{n++;show()};await say(PD[i][2]);a.href=PD[i][3];a.classList.remove('of');show()}
go(cover);
