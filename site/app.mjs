import{GLYPHS,initial,normalizeText,rotate,reflect,toggle,preview,count,createHistory}
  from "./model.mjs";
const $=id=>document.getElementById(id);
const query=new URLSearchParams(location.search).get("study");
const history=createHistory(initial(query));
const glyph=$("glyph"),input=$("sample-text"),cells=$("cells"),ns="http://www.w3.org/2000/svg";
let draft=history.current;
function node(tag,attrs){
  const e=document.createElementNS(ns,tag);
  for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));
  return e;
}
function drawDraft(focus=null){
  cells.replaceChildren();
  cells.style.gridTemplateColumns="repeat("+draft.grid[0].length+",minmax(0,1fr))";
  draft.grid.forEach((r,y)=>r.forEach((v,x)=>{
    const button=document.createElement("button");button.type="button";
    button.dataset.row=String(y);button.dataset.col=String(x);
    button.setAttribute("aria-label","Row "+(y+1)+", column "+(x+1));
    button.setAttribute("aria-pressed",String(Boolean(v)));button.textContent=v?"■":"·";
    button.addEventListener("click",()=>{
      draft={...draft,grid:toggle(draft.grid,y,x)};
      const bit=draft.grid[y][x];button.textContent=bit?"■":"·";
      button.setAttribute("aria-pressed",String(Boolean(bit)));reportDraft();
    });
    cells.append(button);
    if(focus&&focus[0]===y&&focus[1]===x)button.focus();
  }));
  reportDraft();
}
function reportDraft(){
  $("draft-shape").textContent=draft.grid[0].length+" × "+draft.grid.length;
  $("draft-count").textContent=String(count(draft.grid));
  $("draft-status").textContent=JSON.stringify(draft)===JSON.stringify(history.current)?
    "Applied settings":"Draft differs from applied settings";
}
function paint(){
  const s=history.current,grid=s.grid,p=preview(s),out=$("word");
  $("applied").textContent=s.glyph+" / "+grid[0].length+" × "+grid.length;
  $("count").textContent=String(count(grid));$("word-label").textContent=s.text||"(empty)";
  out.replaceChildren();
  p.forEach((item,i)=>{
    const g=item.grid,h=g.length,w=g[0].length;
    const svg=node("svg",{viewBox:"0 0 "+(w*14)+" "+(h*14),role:"img",
      "aria-label":"Symbol "+item.key,"data-key":item.key,"data-index":i});
    svg.style.width=(w*14)+"px";
    g.forEach((r,y)=>r.forEach((v,x)=>{
      if(v)svg.append(node("rect",{x:x*14,y:y*14,width:13,height:13,
        "data-row":y,"data-col":x}));
    }));
    out.append(svg);
  });
  $("undo").disabled=!history.canUndo;
}
function sync(){
  draft=history.current;glyph.value=draft.glyph;input.value=draft.text;drawDraft();paint();
}
glyph.addEventListener("change",()=>{
  draft={...initial(glyph.value),text:draft.text};drawDraft();
});
input.addEventListener("input",()=>{
  draft={...draft,text:normalizeText(input.value)};input.value=draft.text;reportDraft();
});
$("rotate").addEventListener("click",()=>{draft={...draft,grid:rotate(draft.grid)};drawDraft();});
$("reflect").addEventListener("click",()=>{
  draft={...draft,grid:reflect(draft.grid)};drawDraft();
});
$("apply").addEventListener("click",()=>{history.apply(draft);sync();});
$("undo").addEventListener("click",()=>{history.undo();sync();});
$("reset").addEventListener("click",()=>{history.reset();sync();});
sync();
