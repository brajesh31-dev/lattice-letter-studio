import assert from "node:assert/strict";
import{test}from "node:test";
import{GLYPHS,initial,rotate,reflect,toggle,preview,count,normalize,createHistory}
  from "../site/model.mjs";
// Independent oracle moves each original point into a blank output lattice.
function oracle(grid,turns,mirrored){
  const H=grid.length,W=grid[0].length,w=turns%2?H:W,h=turns%2?W:H;
  const out=Array.from({length:h},()=>Array(w).fill(0));
  grid.forEach((r,y)=>r.forEach((v,x)=>{
    const p=[[x,y],[H-1-y,x],[W-1-x,H-1-y],[y,W-1-x]][turns];
    out[p[1]][mirrored?w-1-p[0]:p[0]]=v;
  }));
  return out;
}
test("all original glyphs, every single cell edit and all 8 transforms",()=>{
  for(const key of Object.keys(GLYPHS)){
    for(let index=-1;index<35;index++){
      const g=initial(key).grid;
      if(index>=0)g[Math.floor(index/5)][index%5]^=1;
      const edited=index<0?initial(key).grid:toggle(initial(key).grid,
        Math.floor(index/5),index%5);
      assert.deepEqual(edited,g);
      let actual=g;
      for(let r=0;r<4;r++){
        assert.deepEqual(actual,oracle(g,r,false));
        assert.deepEqual(reflect(actual),oracle(g,r,true));
        assert.equal(count(actual),count(g));actual=rotate(actual);
      }
      assert.deepEqual(actual,g);assert.deepEqual(reflect(reflect(g)),g);
    }
  }
});
test("preview normalization and reversible history",()=>{
  const base=initial(),h=createHistory();
  assert.equal(h.apply(base),false);
  const next={...base,grid:rotate(toggle(base.grid,0,0)),text:"ACELA"};
  assert.equal(h.apply(next),true);
  const p=preview(h.current);assert.deepEqual(p[0].grid,next.grid);
  assert.deepEqual(p[1].grid,GLYPHS.C);assert.deepEqual(p[4].grid,next.grid);
  assert.equal(h.undo(),true);assert.deepEqual(h.current,base);
  assert.equal(normalize({...base,text:"xLacE!aCeLxxA"}).text,"LACEACEL");
  h.apply(next);h.reset();assert.equal(h.canUndo,false);
});
