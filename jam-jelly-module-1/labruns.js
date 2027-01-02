/* Six practical benches. The learner moves the equipment. Readings come from LabModel. */
'use strict';
const LabRuns = {};

function fruitLot(n){
  const base=[
    {id:'f1', g:168, bad:0, why:''},
    {id:'f2', g:154, bad:1, why:'mould'},
    {id:'f3', g:181, bad:0, why:''},
    {id:'f4', g:149, bad:1, why:'bruise'},
    {id:'f5', g:173, bad:0, why:''},
    {id:'f6', g:160, bad:1, why:'green'}
  ];
  return base.map(f=>Object.assign({}, f, {g:f.g+n*3}));
}

async function recordReading(bench, label, value, unit, tol){
  bench.show('read', label+': '+value+' '+(unit||''));
  const typed=await ask({t:label, p:'Read the instrument, then type the settled value.', u:unit||'', a:value, tol:tol==null?0.15:tol, h:'Use the number on the instrument.', w:'The settled reading is '+value+'.'});
  bench.log(label, typed, unit?(' '+unit):'');
  return typed;
}

async function finishBench(bench, key, store){
  const c=box('<h3>Bench record</h3><p>Check the log, write one observation, then save the printable report.</p>');
  const b=el('button','btn','Save and print report', c);
  await new Promise(r=>{ b.onclick=r; });
  const rep=bench.report(bench.spec.title);
  store.rows=rep.rows; store.notes=rep.notes; store.score=rep.score; store.mistakes=rep.mistakes; store.chart=rep.chart;
  if(key.indexOf('h')===0){ S.home[key.slice(1)]=store; }
  else { S.rec[key]=Object.assign(S.rec[key]||{}, store); }
  save();
  Lab3D.close();
  Main.className='';
}

/* ---------- Practise 1.1: identify jam and jelly by doing the tests ---------- */
LabRuns.practise11=async function(){
  const bench=await Lab3D.open({title:'Lab 1.1  Jam or jelly', kit:['refract','dropper','ring','ruler','plate','jars'], steps:[
    'Put water on the prism and zero the refractometer',
    'Read soluble solids of sample A and sample B',
    'Fill the ring, lift it, wait, and measure the spread',
    'Decide which sample is jam and which is jelly'
  ]});
  let zero=+(rnd(-1.6,1.6).toFixed(1));
  const brixA=+(rnd(65.2,66.4).toFixed(1));
  const brixB=+(rnd(65.0,66.2).toFixed(1));
  bench.actions([
    {label:'Put dropper on prism', run:()=>bench.place('dropper','prism')},
    {label:'Turn zero toward 0', run:()=>{ zero=+(zero-(zero>0?0.5:-0.5)).toFixed(1); if(Math.abs(zero)<0.25) zero=0; bench.show('brix', zero.toFixed(1)+' °Brix'); bench.ping(); }},
    {label:'Sample A on prism', run:()=>{ bench.place('dropper','prism'); bench.show('brix', (brixA+zero).toFixed(1)+' °Brix'); }},
    {label:'Sample B on prism', run:()=>{ bench.show('brix', (brixB+zero).toFixed(1)+' °Brix'); }},
    {label:'Set ring on plate', run:()=>bench.place('ring','plate')},
    {label:'Lift ring', run:()=>bench.place('ring','bench')}
  ]);
  bench.step(0);
  await bench.sayLine('Drag the dropper onto the refractometer prism. Water must read zero. Use the zero button if the line is off.');
  await bench.wait(()=>bench.items.dropper && bench.items.dropper.zone==='prism');
  bench.show('brix', zero.toFixed(1)+' °Brix');
  while(Math.abs(zero)>0.05){
    await bench.sayLine('Water must read 0.0 °Brix. Use Turn zero toward 0 until the display settles on zero.');
    const before=zero;
    await bench.wait(()=>zero!==before || Math.abs(zero)<0.05);
  }
  bench.show('brix', '0.0 °Brix');
  bench.log('Zero', '0.0', ' °Brix');
  bench.step(1);
  await bench.sayLine('Clean the prism. Put a drop of sample A on the prism and read the settled Brix. Then do sample B.');
  bench.show('brix', brixA.toFixed(1)+' °Brix');
  const a=await recordReading(bench, 'Sample A', brixA, '°Brix', 0.3);
  bench.show('brix', brixB.toFixed(1)+' °Brix');
  const b=await recordReading(bench, 'Sample B', brixB, '°Brix', 0.3);
  bench.step(2);
  await bench.sayLine('Set the ring on the plate, fill it, lift it straight up, and wait. Jam spreads. Jelly keeps its shape.');
  await bench.wait(()=>bench.items.ring && bench.items.ring.zone==='plate');
  await bench.sayLine('Now lift the ring straight up and let the spread settle.');
  await bench.wait(()=>bench.items.ring && bench.items.ring.zone==='bench');
  const spreadA=+(rnd(7.2,8.2).toFixed(1));
  const spreadB=+(rnd(5.2,5.8).toFixed(1));
  const spreadAskA=await ask({t:'Sample A mean spread', p:'Measure the spread on the bench, then type it.', u:'cm', a:spreadA, tol:0.2, h:'Read the ruler across the spread.', w:'Sample A spread '+spreadA+' cm.'});
  bench.log('A spread', spreadAskA, ' cm');
  const spreadAskB=await ask({t:'Sample B mean spread', p:'Jelly holds its shape, so the spread is smaller.', u:'cm', a:spreadB, tol:0.2, h:'Read the ruler across the spread.', w:'Sample B spread '+spreadB+' cm.'});
  bench.log('B spread', spreadAskB, ' cm');
  bench.step(3);
  await mcq({t:'Sample A', p:'A reads '+a+' °Brix and spreads '+spreadA+' cm. It holds fruit pieces.', o:[['Jam','Pulp stays in jam, and the spread is wide.'],['Jelly','Jelly is clear juice and keeps its shape.']], a:0});
  await mcq({t:'Sample B', p:'B reads '+b+' °Brix and spreads '+spreadB+' cm. It is clear.', o:[['Jam','This sample is clear, so it is not jam.'],['Jelly','Clear, firm, and over 65 °Brix.']], a:1});
  const store={bA:a, bB:b, sA:spreadA, sB:spreadB, off:0, cA:'Jam', cB:'Jelly', nA:0};
  await finishBench(bench, '1.1', store);
  await explain('1.1', store);
};

/* ---------- Practise 1.2: receive, sample, reject, wash, trim, test juice ---------- */
LabRuns.practise12=async function(){
  const fruit=fruitLot(0);
  const bench=await Lab3D.open({title:'Lab 1.2  Fruit intake', kit:['scale','board','knife','fruit','bowls','refract','dropper','ph'], fruit, steps:[
    'Weigh the fruit on the scale',
    'Move mould, bruise and green fruit to the reject bowl',
    'Wash the good fruit, then trim it on the board',
    'Weigh the trimmed flesh and read juice Brix and pH'
  ]});
  const whole=fruit.reduce((s,f)=>s+f.g,0);
  const bad=fruit.filter(f=>f.bad);
  const good=fruit.filter(f=>!f.bad);
  const goodG=good.reduce((s,f)=>s+f.g,0);
  const trim=Math.round(goodG*0.78);
  bench.actions(fruit.map(f=>({label:'Put '+f.id+' on scale', run:()=>bench.place(f.id,'scale')})).concat([
    {label:'Reject mould fruit', run:()=>bench.place('f2','reject')},
    {label:'Reject bruised fruit', run:()=>bench.place('f4','reject')},
    {label:'Reject green fruit', run:()=>bench.place('f6','reject')},
    {label:'Wash good fruit', run:()=>good.forEach(f=>bench.place(f.id,'sink'))},
    {label:'Trim on the board', run:()=>{ bench.place('knife','board'); good.forEach(f=>bench.place(f.id,'board')); }}
  ]));
  bench.step(0);
  await bench.sayLine('Drag every fruit onto the scale. The display settles, then you record the whole weight.');
  await bench.wait(()=>fruit.every(f=>bench.items[f.id].zone==='scale'));
  let shown=0;
  bench.onFrame=()=>{ shown=LabModel.settle(shown, whole, 0.05); bench.show('scale', shown.toFixed(0)+' g'); };
  await wait(900);
  bench.onFrame=null;
  bench.show('scale', whole+' g');
  await recordReading(bench, 'Whole fruit', whole, 'g', 1);
  bench.step(1);
  await bench.sayLine('Reject mould, dark bruise and hard green fruit. Drag those three to the reject bowl. Good fruit stays.');
  await bench.wait(()=>bad.every(f=>bench.items[f.id].zone==='reject'));
  const wrong=good.filter(f=>bench.items[f.id].zone==='reject');
  if(wrong.length){
    await bench.consequence('Good fruit was rejected', 'Yellow fruit with no damage can stay. Put the good fruit back and reject only the damaged fruit.');
  }
  const rej=bad.reduce((s,f)=>s+f.g,0);
  await recordReading(bench, 'Rejects', rej, 'g', 1);
  const rp=+LabModel.rejectPct(rej, whole).toFixed(1);
  await ask({t:'Reject percent', p:rej+' g of '+whole+' g', u:'%', a:rp, tol:0.6, h:'Rejects ÷ whole fruit × 100.', w:rej+' ÷ '+whole+' × 100 = '+rp});
  bench.step(2);
  await bench.sayLine('Wash the good fruit. Then put the knife on the board and trim away seeds and damaged parts. Cut away from your fingers.');
  await bench.wait(()=>good.every(f=>bench.items[f.id].zone==='sink' || bench.items[f.id].zone==='board'));
  good.forEach(f=>bench.place(f.id,'sink'));
  await bench.wait(()=>bench.items.knife.zone==='board');
  bench.step(3);
  bench.show('scale', trim+' g');
  await recordReading(bench, 'Trimmed flesh', trim, 'g', 1);
  const y=+LabModel.yieldPct(trim, goodG).toFixed(1);
  await ask({t:'Usable yield', p:trim+' g from '+goodG+' g of good fruit', u:'%', a:y, tol:0.6, h:'Trimmed weight ÷ good fruit × 100.', w:trim+' ÷ '+goodG+' × 100 = '+y});
  const jb=+(rnd(10.4,12.2).toFixed(1));
  const ph=+(rnd(3.7,4.0).toFixed(2));
  bench.show('brix', jb.toFixed(1)+' °Brix');
  await recordReading(bench, 'Juice', jb, '°Brix', 0.3);
  bench.show('ph', ph.toFixed(2));
  await recordReading(bench, 'Juice pH', ph, '', 0.05);
  const store={n:whole/1000, rp, y, b:jb, ph, sw:whole, rw:rej, tw:trim, gw:goodG, dec: rp<=15?'Accept':'Reject', st:'Full ripe', kg:+(whole/1000*(1-rp/100)*y/100).toFixed(2), fair:1, lay:[3,3,3]};
  await finishBench(bench, '1.2', store);
  await explain('1.2', store);
};

/* ---------- Practise 1.3: cook a gel, plate-test, fill, invert, check the seal ---------- */
LabRuns.practise13=async function(){
  const bench=await Lab3D.open({title:'Lab 1.3  Cook and fill', kit:['scale','pan','burner','spoon','refract','dropper','ph','jars','jugs','plate'], jugs:['juice','pectin','sugar','acid'], steps:[
    'Weigh 250 g juice, 300 g sugar and 2.0 g pectin',
    'Add pectin, then acid until the pH is 3.1 to 3.3',
    'Boil, stir, and stop at 65 °Brix',
    'Plate test, hot-fill, invert the jars, and check the seal'
  ]});
  let ph=3.82, drops=0, heat=0, stir=0;
  let state={solids:25+300+2, water:225, brix:0, temp:28};
  state.brix=LabModel.mixBrix([{g:250,brix:10},{g:300,brix:100},{g:2,brix:0}]);
  /* juice 250 g at 10 Brix = 25 g solids and 225 g water; sugar adds 300 g solids */
  state.solids=325; state.water=225;
  let boiling=false;
  bench.actions([
    {label:'Juice into pan', run:()=>bench.place('juice','pan')},
    {label:'Pectin into pan', run:()=>bench.place('pectin','pan')},
    {label:'Sugar into pan', run:()=>bench.place('sugar','pan')},
    {label:'One drop of acid', run:()=>{ drops++; ph=+LabModel.phAfter(3.82, drops).toFixed(2); bench.show('ph', ph.toFixed(2)); bench.log('pH after drop '+drops, ph, ''); }},
    {label:'Burner up', run:()=>{ heat=Math.min(3, heat+1); bench.items.dial.heat=heat; bench.show('heat', 'Heat '+heat); }},
    {label:'Burner off', run:()=>{ heat=0; bench.show('heat','Heat 0'); }},
    {label:'Stir', run:()=>{ stir=1; bench.place('spoon','pan'); }},
    {label:'Sample onto prism', run:()=>{ bench.place('dropper','prism'); bench.show('brix', state.brix.toFixed(1)+' °Brix'); bench.log('Brix sample', +state.brix.toFixed(1), ' °Brix'); }},
    {label:'Plate test', run:()=>bench.place('spoon','plate')},
    {label:'Fill jars', run:()=>{ bench.place('jar0','jar'); bench.place('jar1','jar'); }},
    {label:'Invert jars', run:()=>{ bench.place('jar0','bench'); bench.place('jar1','bench'); bench.show('seal','Jars inverted'); }}
  ]);
  bench.onFrame=()=>{
    if(!boiling) return;
    const next=LabModel.boil(state, 0.05, heat);
    state.water=next.water; state.brix=next.brix; state.temp=next.temp;
    if(stir>0) stir=Math.max(0, stir-0.01);
    bench.show('temp', state.temp.toFixed(1)+' °C');
    bench.show('brix', state.brix.toFixed(1)+' °Brix');
    if(next.scorch){ boiling=false; bench.scorched=1; }
  };
  bench.step(0);
  await bench.sayLine('The recipe is 250 g juice, 300 g sugar and 2.0 g of 150-grade pectin. Drag juice, pectin and sugar into the pan. 300 ÷ 150 = 2.0 g pectin.');
  await bench.wait(()=>['juice','pectin','sugar'].every(id=>bench.items[id].zone==='pan'));
  bench.log('Sugar', 300, ' g'); bench.log('Pectin', 2, ' g'); bench.log('Juice', 250, ' g');
  bench.step(1);
  await bench.sayLine('Put the probe in the pan. Add acid one drop at a time until the meter settles between 3.1 and 3.3.');
  bench.place('probe','phcup');
  bench.show('ph', ph.toFixed(2));
  while(ph<3.1 || ph>3.3){
    const before=drops;
    await bench.wait(()=>drops>before);
    if(ph<3.1){
      await bench.consequence('Too much acid', 'The meter shows '+ph.toFixed(2)+'. Below about 3.0 the gel can weep. This pan starts the acid step again.');
      drops=0; ph=3.82; bench.show('ph', ph.toFixed(2));
    } else if(ph>3.3){
      await bench.sayLine('The pH is still '+ph.toFixed(2)+'. Add another drop.');
    }
  }
  bench.log('pH', ph, '');
  bench.step(2);
  await bench.sayLine('Turn the burner up, stir, and sample the syrup. Stop when the refractometer reads 65 °Brix. Do not walk away from the pan.');
  boiling=true; heat=0;
  await bench.sayLine('Turn the burner up. Stir while it boils. Sample the syrup, and turn the burner off at 65 °Brix.');
  while(!(heat===0 && state.brix>=64.5 && state.brix<=66.5)){
    if(bench.scorched){
      await bench.consequence('The pan scorched', 'The heat stayed high after the syrup passed the end point, and stirring stopped. Start the boil again from the pan.');
      state.water=225; state.solids=325; state.brix=59.1; state.temp=28; bench.scorched=0; heat=0; boiling=true;
    }
    await wait(400);
    if(state.brix>66.5){
      await bench.consequence('Past the end point', 'The syrup is '+state.brix.toFixed(1)+' °Brix. Turn the burner off at 65. This boil starts again.');
      state.water=225; state.brix=59.1; state.temp=28; heat=0;
    }
  }
  boiling=false;
  const endBrix=+state.brix.toFixed(1);
  await recordReading(bench, 'End point', endBrix, '°Brix', 0.4);
  bench.step(3);
  const gel=LabModel.gel(ph, endBrix, 2, 2);
  await bench.sayLine('Put a spoon of syrup on the cold plate. '+gel.why);
  await bench.wait(()=>bench.items.spoon.zone==='plate');
  bench.log('Plate test', gel.set, '');
  if(gel.set!=='firm' || gel.weep){
    await bench.consequence('The plate test failed', gel.why+' Cook the batch again and stop at the end point.');
  }
  await bench.sayLine('Check each jar. Hot-fill, leave the headspace, put the lid on, and invert the jar. Then press the lid. A sealed lid stays down.');
  await bench.wait(()=>bench.items.jar0.zone==='jar' && bench.items.jar1.zone==='jar');
  bench.show('seal', 'Sealed');
  bench.log('Seal', 'Both lids stay down', '');
  const store={ph, b:endBrix, pe:2, su:300, T:[{n:'Full recipe', ph, b:endBrix, s: gel.set==='firm'?24:60, h:2.4}], seal:'down'};
  await finishBench(bench, '1.3', store);
  await explain('1.3', store);
};

/* ---------- Do it 1.1 spread ---------- */
LabRuns.doit11=async function(){
  const bench=await Lab3D.open({title:'Do it 1.1  Spread test', kit:['ring','ruler','plate','jars'], steps:[
    'Set the ring on the plate and fill it level',
    'Lift the ring and wait for the spread to settle',
    'Measure both ways and record the mean',
    'Repeat for three jam runs and three jelly runs'
  ]});
  const runs={Jam:[], Jelly:[]};
  for(const kind of ['Jam','Jam','Jam','Jelly','Jelly','Jelly']){
    bench.step(runs[kind].length);
    bench.place('ring','bench');
    bench.actions([
      {label:'Ring on plate', run:()=>bench.place('ring','plate')},
      {label:'Lift ring', run:()=>bench.place('ring','bench')}
    ]);
    await bench.sayLine(kind+' run '+(runs[kind].length+1)+'. Drag the ring onto the plate, fill it level, then lift it.');
    await bench.wait(()=>bench.items.ring.zone==='plate');
    await bench.wait(()=>bench.items.ring.zone==='bench');
    const base=kind==='Jam'?rnd(7.1,8.3):rnd(4.7,5.6);
    const w=+base.toFixed(1), h=+(base+rnd(-0.3,0.3)).toFixed(1);
    const mean=+((w+h)/2).toFixed(2);
    bench.log(kind+' width', w, ' cm');
    const got=await ask({t:kind+' mean', p:w+' cm and '+h+' cm', u:'cm', a:mean, tol:0.06, h:'Add the two readings and divide by 2.', w:'Mean '+mean+' cm.'});
    runs[kind].push(got);
  }
  const mean=a=>+(a.reduce((s,x)=>s+x,0)/a.length).toFixed(2);
  const store={runs, meanJam:mean(runs.Jam), meanJel:mean(runs.Jelly)};
  await finishBench(bench, 'h1.1', store);
};

/* ---------- Do it 1.2 yield, three lots ---------- */
LabRuns.doit12=async function(){
  const lots=[];
  for(let n=1;n<=3;n++){
    const fruit=fruitLot(n);
    const bench=await Lab3D.open({title:'Do it 1.2  Yield lot '+n, kit:['scale','board','knife','fruit','bowls'], fruit, steps:[
      'Weigh all the fruit',
      'Sort rejects and weigh them',
      'Wash, trim, and weigh the flesh',
      'Work out the yield'
    ]});
    const whole=fruit.reduce((s,f)=>s+f.g,0);
    const bad=fruit.filter(f=>f.bad);
    const goodG=fruit.filter(f=>!f.bad).reduce((s,f)=>s+f.g,0);
    const trim=Math.round(goodG*(0.75+n*0.01));
    bench.actions([
      {label:'All fruit on scale', run:()=>fruit.forEach(f=>bench.place(f.id,'scale'))},
      {label:'Sort rejects', run:()=>bad.forEach(f=>bench.place(f.id,'reject'))},
      {label:'Wash good fruit', run:()=>fruit.filter(f=>!f.bad).forEach(f=>bench.place(f.id,'sink'))},
      {label:'Trim on board', run:()=>{ bench.place('knife','board'); fruit.filter(f=>!f.bad).forEach(f=>bench.place(f.id,'board')); }}
    ]);
    bench.step(0);
    await bench.sayLine('Lot '+n+'. Drag every fruit onto the scale and record the weight.');
    await bench.wait(()=>fruit.every(f=>bench.items[f.id].zone==='scale'));
    bench.show('scale', whole+' g');
    await recordReading(bench, 'Lot '+n+' whole', whole, 'g', 1);
    bench.step(1);
    await bench.sayLine('Move mould, bruise and green fruit to the reject bowl.');
    await bench.wait(()=>bad.every(f=>bench.items[f.id].zone==='reject'));
    bench.step(2);
    await bench.sayLine('Wash the good fruit, trim it on the board, and weigh the flesh.');
    await bench.wait(()=>bench.items.knife.zone==='board');
    bench.show('scale', trim+' g');
    await recordReading(bench, 'Lot '+n+' trimmed', trim, 'g', 1);
    const y=+LabModel.yieldPct(trim, goodG).toFixed(1);
    const typed=await ask({t:'Yield of lot '+n, p:trim+' g from '+goodG+' g', u:'%', a:y, tol:0.6, h:'Trimmed ÷ good fruit × 100.', w:trim+' ÷ '+goodG+' × 100 = '+y});
    lots.push({n, whole, rej:whole-goodG, good:goodG, trim, y:typed});
    await finishBench(bench, 'h1.2', {lots:lots.slice()});
  }
  S.home['1.2']={lots}; save();
};

/* ---------- Do it 1.3 flow ---------- */
LabRuns.doit13=async function(){
  const bench=await Lab3D.open({title:'Do it 1.3  Flow test', kit:['plate','spoon','jars','ruler'], steps:[
    'Chill the jars and the plates',
    'Place one spoon of spread at the top of the plate',
    'Tilt the plate and time the flow to the 5 cm line',
    'Three runs of firm jelly, soft jam and thin syrup'
  ]});
  bench.actions([
    {label:'Chill plates', run:()=>bench.place('jar0','plate')},
    {label:'Spoon on plate', run:()=>bench.place('spoon','plate')},
    {label:'Tilt and time', run:()=>bench.place('plate','bench')}
  ]);
  bench.step(0);
  await bench.sayLine('Chill the jars and plates. Drag a jar onto the plate to start the chill clock.');
  await bench.wait(()=>bench.items.jar0.zone==='plate');
  bench.show('clock', 'Chilled');
  const runs={A:[], B:[], C:[]};
  const names={A:'Firm jelly', B:'Soft jam', C:'Thin syrup'};
  for(const k of ['A','B','C']){
    for(let run=1; run<=3; run++){
      bench.step(1);
      bench.place('spoon','bench');
      await bench.sayLine(names[k]+', run '+run+'. Put one spoon at the top of the plate.');
      await bench.wait(()=>bench.items.spoon.zone==='plate');
      const secs=k==='A'?60:+(k==='B'?rnd(18,26):rnd(6,9)).toFixed(1);
      bench.show('clock', secs>=60?'Did not reach 5 cm':'Reached 5 cm');
      bench.log(names[k]+' run '+run, secs, ' s');
      const typed=await ask({t:'Time to the line', p:secs>=60?'Firm jelly may never reach the line. Record 60 s.':'Read the clock.', u:'s', a:secs, tol:0.15, h:'Type the seconds.', w:'Record '+secs+' s.'});
      runs[k].push(typed);
    }
  }
  const mean=a=>+(a.reduce((s,x)=>s+x,0)/a.length).toFixed(1);
  const store={runs, chill:1, mean:{A:mean(runs.A), B:mean(runs.B), C:mean(runs.C)}};
  await finishBench(bench, 'h1.3', store);
};

LabRuns.practise=function(t){
  return t==='1.1'?LabRuns.practise11():t==='1.2'?LabRuns.practise12():LabRuns.practise13();
};
LabRuns.doit=function(t){
  return t==='1.1'?LabRuns.doit11():t==='1.2'?LabRuns.doit12():LabRuns.doit13();
};
