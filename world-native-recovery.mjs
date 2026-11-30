// Baseline bodily rest only; no awakening, free native charge, or injury repair.
// Registered exclusively at settled training locations, not active wilderness sites.
export function settlementManaRest(regions){
 const targets={};
 for(const r of regions)for(const kind of ['capital','academy']){
  const location=r.id+'-'+kind;
  targets['mana-rest-'+location]={location,progress:0,healthCare:{kind:'rest',hp:0,cost:0,seconds:1800,uses:1,manaRecovery:{amount:25,ceiling:100}}};
 }
 return {targets};
}
