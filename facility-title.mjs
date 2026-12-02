// Current title is separate from immutable construction provenance.
export function facilityOwner(item){
 const c=item?.creationRecord;
 return c?.facility?(item.facilityTitle?.owner??c.institution??c.maker):null;
}
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const positive=x=>Number.isSafeInteger(x)&&x>0;
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const exact=(x,ks)=>record(x)&&Object.keys(x).length===ks.length&&Object.keys(x).every(k=>ks.includes(k));
export function validateFacilityTitle(s,id,item){
 const x=item.facilityTitle,sale=item.facilitySale,c=item.creationRecord;
 if(x!==undefined){
  if(!c?.facility||!exact(x,['owner','revision'])||!own(s.organisations,x.owner)||!positive(x.revision)||x.revision<=c.revision||x.revision>s.revision)throw Error('invalid facility title');
  const receipt=Object.values(s.history??{}).find(h=>h.result?.revision===x.revision)?.result;
  if(receipt?.success!==true||receipt.institution?.kind!=='acquire-premises'||receipt.institution.id!==x.owner||receipt.institution.facility!==id)throw Error('invalid facility title provenance');
 }
 if(sale!==undefined){
  if(!c?.facility||!exact(sale,['seller','price','revision'])||sale.seller!==facilityOwner(item)||!own(s.organisations,sale.seller)||!positive(sale.price)||!positive(sale.revision)||sale.revision<=c.revision||sale.revision>s.revision||own(s.organisations[sale.seller].offices,id))throw Error('invalid facility sale');
  const receipt=Object.values(s.history??{}).find(h=>h.result?.revision===sale.revision)?.result;
  if(receipt?.success!==true||receipt.institution?.kind!=='premises-sale'||receipt.institution.id!==sale.seller||receipt.institution.facility!==id||receipt.institution.price!==sale.price)throw Error('invalid facility sale provenance');
 }
}
