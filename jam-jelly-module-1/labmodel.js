/* Teaching models for the Module 1 benches. A food technologist has not checked these. */
'use strict';
const LabModel = {
  /* Soluble solids from a mass balance. masses in grams, brix of each part. */
  mixBrix(parts){
    let m=0, s=0;
    for(const p of parts){ m+=p.g; s+=p.g*(p.brix/100); }
    return m>0 ? s/m*100 : 0;
  },
  /* Water boiled off raises Brix. solids stay, water leaves. */
  boil(state, dt, heat){
    const rate = heat<=0 ? 0 : heat===1 ? 0.9 : heat===2 ? 2.2 : 3.4; /* g water / bench second */
    const water = Math.max(0, state.water - rate*dt);
    const solids = state.solids;
    const mass = solids + water;
    const brix = mass>0 ? solids/mass*100 : 0;
    /* Approximate boiling point of a sucrose syrup. Not a plant standard. */
    const bp = 100 + Math.max(0, brix-8)*0.078;
    const target = heat<=0 ? 28 : bp;
    const temp = state.temp + (target-state.temp)*Math.min(1, dt*0.35);
    const scorch = heat>=3 && brix>66.5 && state.stir < 0.4;
    return {water, solids, brix, temp, bp, scorch};
  },
  /* Citric drops on a buffered juice. Teaching curve, not a titration table. */
  phAfter(start, drops){
    return Math.max(2.4, start - 0.11*drops - 0.012*drops*drops);
  },
  gel(ph, brix, pectinG, needG){
    if(pectinG < needG*0.6) return {set:'none', weep:false, why:'Too little pectin. The chains cannot make a net.'};
    if(brix < 55) return {set:'none', weep:false, why:'Soluble solids are under 55%. Water keeps the chains apart.'};
    if(ph > 3.5) return {set:'none', weep:false, why:'pH is above 3.5. The chains stay charged and push apart.'};
    if(ph < 2.8) return {set:'firm', weep:true, why:'pH is very low. The gel sets, then weeps liquid.'};
    if(brix < 62) return {set:'soft', weep:false, why:'Soluble solids are under the 65 °Brix end point used in this lab.'};
    if(brix > 68) return {set:'stiff', weep:false, why:'The syrup went past the end point and set too stiff.'};
    return {set:'firm', weep:false, why:'Acid, sugar and pectin are all in range, so the gel holds.'};
  },
  yieldPct(trim, good){ return good>0 ? trim/good*100 : 0; },
  rejectPct(rej, sample){ return sample>0 ? rej/sample*100 : 0; },
  /* Balance display walks toward the true mass, with a little noise, then settles. */
  settle(shown, target, dt){
    const next = shown + (target-shown)*Math.min(1, dt*4.2);
    const noise = Math.abs(target-next)>0.15 ? (Math.random()-0.5)*0.4 : (Math.random()-0.5)*0.04;
    const v = next+noise;
    return Math.abs(v-target)<0.06 ? target : v;
  },
  meter(shown, target, dt, noise){
    const next = shown + (target-shown)*Math.min(1, dt*2.4);
    const n = Math.abs(target-next)>0.08 ? (Math.random()-0.5)*noise : (Math.random()-0.5)*noise*0.15;
    return Math.abs(next-target)<0.02 ? target : next+n;
  }
};
if(typeof window!=='undefined') window.LabModel=LabModel;
