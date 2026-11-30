import { describe,it,expect } from 'vitest';
import { mergeGardenDecor,maturityDates } from '@/lib/gardenDecor';
describe('garden customization',()=>{
 it('merges independent fields and preserves explicit clears',()=>expect(mergeGardenDecor({'name:0':{value:'Fern',updatedAt:1},favorite:{value:'0',updatedAt:1}},{favorite:{value:'',updatedAt:2}})).toEqual({'name:0':{value:'Fern',updatedAt:1},favorite:{value:'',updatedAt:2}}));
 it('resolves equal timestamps deterministically',()=>{const a={environment:{value:'shelf',updatedAt:1}},b={environment:{value:'window',updatedAt:1}};expect(mergeGardenDecor(a,b)).toEqual(mergeGardenDecor(b,a));});
 it('derives maturity dates without counting skipped or duplicate sessions',()=>{const s={id:'a',endedAt:100,seconds:7200,status:'completed' as const,task:null};expect(maturityDates([s,s,{...s,id:'b',status:'skipped'},{...s,id:'c',endedAt:200}],10)).toEqual([100,200]);});
});
