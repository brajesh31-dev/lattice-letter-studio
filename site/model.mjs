const bits=a=>Object.freeze(a.map(r=>Object.freeze([...r].map(Number))));
export const GLYPHS=Object.freeze({
  A:bits(["01110","10001","10001","11111","10001","10001","10001"]),
  C:bits(["01111","10000","10000","10000","10000","10000","01111"]),
  E:bits(["11111","10000","10000","11110","10000","10000","11111"]),
  L:bits(["10000","10000","10000","10000","10000","10000","11111"])
});
export function initial(glyph="A"){
  const key=Object.hasOwn(GLYPHS,glyph)?glyph:"A";
  return {glyph:key,grid:GLYPHS[key].map(r=>[...r]),text:"LACE"};
}
export function normalizeText(text){
  return String(text??"").toUpperCase().replace(/[^ACEL]/g,"").slice(0,8);
}
export function normalize(s){
  const base=initial(s.glyph),g=s.grid;
  const valid=Array.isArray(g)&&((g.length===7&&g.every(r=>Array.isArray(r)&&r.length===5))||
    (g.length===5&&g.every(r=>Array.isArray(r)&&r.length===7)))&&
    g.every(r=>r.every(v=>v===0||v===1));
  return {...base,grid:valid?g.map(r=>[...r]):base.grid,text:normalizeText(s.text??"LACE")};
}
export function rotate(grid){
  return Array.from({length:grid[0].length},(_,y)=>
    Array.from({length:grid.length},(_,x)=>grid[grid.length-1-x][y]));
}
export function reflect(grid){return grid.map(r=>[...r].reverse());}
export function toggle(grid,row,col){
  return grid.map((r,y)=>r.map((v,x)=>y===row&&x===col?1-v:v));
}
export function preview(state){
  const s=normalize(state);
  return [...s.text].map(key=>({key,grid:key===s.glyph?s.grid:GLYPHS[key].map(r=>[...r])}));
}
export function count(grid){return grid.flat().reduce((a,b)=>a+b,0);}
export function createHistory(base=initial()){
  let current=normalize(base),past=[];
  return{
    get current(){return normalize(current);},
    get canUndo(){return past.length>0;},
    apply(next){
      next=normalize(next);
      if(JSON.stringify(next)===JSON.stringify(current))return false;
      past=[...past,current].slice(-30);current=next;return true;
    },
    undo(){if(!past.length)return false;current=past.pop();return true;},
    reset(){past=[];current=initial();}
  };
}
