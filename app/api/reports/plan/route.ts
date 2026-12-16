import {NextResponse} from "next/server";
import * as XLSX from "xlsx";
import puppeteer from "puppeteer";
import {prisma} from "@/lib/db/prisma";
import {requirePlan} from "@/lib/auth/access";
import {formationIntersections} from "@/lib/engineering/formations";
import type {FormationInput,SurveyStation} from "@/lib/engineering/types";

const esc=(v:unknown)=>String(v??"").replace(/[&<>\"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]!));
const num=(v:unknown,d=2)=>typeof v==="number"&&Number.isFinite(v)?v.toFixed(d):String(v??"");

export async function GET(req:Request){
  const u=new URL(req.url),planId=u.searchParams.get("planId")||"",format=u.searchParams.get("format")||"xlsx";
  const {plan}=await requirePlan(planId);
  const data=await prisma.trajectoryPlan.findUnique({where:{id:plan.id},include:{
    project:{include:{formations:true}},well:true,wellbore:true,
    revisions:{orderBy:{revision:"desc"},take:1,include:{surveyDataset:true,targets:true,constraints:true,casingPoints:true,antiCollisionResults:true}},
    assumptions:true,scenarios:true
  }});
  if(!data)return NextResponse.json({error:"Plan not found."},{status:404});
  const rev=data.revisions[0],stations=((rev?.surveyDataset?.stations as any[])||[]) as SurveyStation[];
  const formations:FormationInput[]=data.project.formations.map(x=>{const g=x.geometry as any;return{id:x.id,name:x.name,type:(x.type==="planar"?"planar":"horizontal"),topTvd:Number(g.topTvd??g.referenceTopTvd??g.top??0),baseTvd:Number(g.baseTvd??g.referenceBaseTvd??g.base??0),referenceNorth:g.referenceNorth==null?undefined:Number(g.referenceNorth),referenceEast:g.referenceEast==null?undefined:Number(g.referenceEast),referenceTopTvd:g.referenceTopTvd==null?undefined:Number(g.referenceTopTvd),referenceBaseTvd:g.referenceBaseTvd==null?undefined:Number(g.referenceBaseTvd),strike:g.strike==null?undefined:Number(g.strike),dip:g.dip==null?undefined:Number(g.dip),dipDirection:g.dipDirection==null?undefined:Number(g.dipDirection),colour:x.colour||undefined,...((x.constraints as any)||{})}});
  const intersections=formationIntersections(stations,formations).map(x=>({Formation:x.name,Entry_MD_m:x.entry?.md??null,Entry_TVD_m:x.entry?.tvd??null,Entry_Inc_deg:x.entry?.inc??null,Entry_Az_deg:x.entry?.azi??null,Exit_MD_m:x.exit?.md??null,Exit_TVD_m:x.exit?.tvd??null,Exposure_MD_m:x.exposure}));
  const casing=(rev?.casingPoints||[]).map(c=>{const x=(c.constraints as any)||{};return{Name:c.name,Exact_TVD_m:c.exactTvd,Min_TVD_m:c.minTvd,Max_TVD_m:c.maxTvd,Max_Inc_deg:x.maxInc??null,Max_DLS_deg_per_30m:x.maxDls??null,Min_Tangent_m:x.minTangent??null}});
  if(format==="xlsx"){
    const wb=XLSX.utils.book_new(),summary=[{Project:data.project.name,Well:data.well.name,Wellbore:data.wellbore.name,Plan:data.name,Revision:rev?.label||"",Status:rev?.status||"",CRS:data.project.crsName||data.project.crsEpsg||"",EngineVersion:rev?.calculationVersion||""}];
    XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(summary),"Summary");
    XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(stations),"Survey");
    XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(rev?.targets.map(x=>({name:x.name,type:x.type,geometry:JSON.stringify(x.geometry),tolerance:JSON.stringify(x.tolerance),entryConstraints:JSON.stringify(x.entryConstraints)}))||[]),"Targets");
    XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(rev?.constraints.map(x=>({name:x.name,category:x.category,hard:x.isHard,rule:JSON.stringify(x.rule)}))||[]),"Constraints");
    XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(intersections),"Formation Intersections");
    XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(casing),"Casing");
    XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(rev?.antiCollisionResults||[]),"Anti-Collision");
    XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(data.assumptions),"Assumptions");
    XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(data.scenarios.map(x=>({name:x.name,score:x.score,result:JSON.stringify(x.resultSummary)}))),"Scenarios");
    const buf=XLSX.write(wb,{type:"buffer",bookType:"xlsx"});
    return new NextResponse(buf,{headers:{"Content-Type":"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet","Content-Disposition":`attachment; filename="${data.well.name.replace(/[^a-z0-9_-]+/gi,"-")}-trajectory.xlsx"`}});
  }
  const rows=stations.slice(0,500).map(s=>`<tr><td>${num(s.md)}</td><td>${num(s.inc)}</td><td>${num(s.azi)}</td><td>${num(s.tvd)}</td><td>${num(s.north)}</td><td>${num(s.east)}</td><td>${num(s.dls)}</td></tr>`).join("");
  const targetRows=(rev?.targets||[]).map(t=>`<tr><td>${esc(t.name)}</td><td>${esc(t.type)}</td><td colspan="5">${esc(JSON.stringify(t.geometry))}</td></tr>`).join("");
  const formationRows=intersections.map(x=>`<tr><td>${esc(x.Formation)}</td><td>${num(x.Entry_MD_m)}</td><td>${num(x.Entry_TVD_m)}</td><td>${num(x.Entry_Inc_deg)}</td><td>${num(x.Exit_MD_m)}</td><td>${num(x.Exposure_MD_m)}</td></tr>`).join("");
  const casingRows=casing.map(x=>`<tr><td>${esc(x.Name)}</td><td>${num(x.Exact_TVD_m)}</td><td>${num(x.Min_TVD_m)}</td><td>${num(x.Max_TVD_m)}</td><td>${num(x.Max_Inc_deg)}</td><td>${num(x.Max_DLS_deg_per_30m)}</td></tr>`).join("");
  const collisionRows=(rev?.antiCollisionResults||[]).map(x=>`<tr><td>${esc(x.offsetName||x.offsetKey)}</td><td>${num(x.subjectMd)}</td><td>${num(x.offsetMd)}</td><td>${num(x.centreDistance)}</td><td>${num(x.separationFactor)}</td><td>${esc(x.status)}</td></tr>`).join("");
  const assumptions=(data.assumptions||[]).map(a=>`<li><b>${esc(a.description)}</b>${a.source?` — ${esc(a.source)}`:""}</li>`).join("")||"<li>None recorded.</li>";
  const html=`<!doctype html><html><head><style>body{font:11px Arial;color:#17241c;padding:30px}h1{font-size:22px}h2{margin-top:22px}.meta{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.box{border:1px solid #dfe8e1;padding:8px}table{width:100%;border-collapse:collapse;margin-top:10px}th,td{border-bottom:1px solid #ddd;padding:5px;text-align:right}th:first-child,td:first-child{text-align:left}.brand{color:#247d3b;font-weight:bold}.note{background:#f0f6f1;border:1px solid #dfe8e1;padding:9px}.small{font-size:9px;color:#5e6c62}</style></head><body><div class="brand">EngiWell Trajectory</div><h1>${esc(data.well.name)} — ${esc(data.name)}</h1><div class="meta"><div class="box">Project<br><b>${esc(data.project.name)}</b></div><div class="box">Revision<br><b>${esc(rev?.label)}</b></div><div class="box">Status<br><b>${esc(rev?.status)}</b></div><div class="box">CRS<br><b>${esc(data.project.crsName||data.project.crsEpsg)}</b></div></div><h2>Design basis</h2><p class="note">Generated by EngiWell Trajectory. Engineering calculations and anti-collision outputs require competent engineering review. Geometric closest approach is not a substitute for an accepted uncertainty-based clearance analysis.</p><h2>Targets</h2><table><tr><th>Name</th><th>Type</th><th colspan="5">Geometry</th></tr>${targetRows||'<tr><td colspan="7">No targets recorded.</td></tr>'}</table><h2>Formation intersections</h2><table><tr><th>Formation</th><th>Entry MD</th><th>Entry TVD</th><th>Entry Inc</th><th>Exit MD</th><th>Exposure MD</th></tr>${formationRows||'<tr><td colspan="6">No intersections.</td></tr>'}</table><h2>Casing points</h2><table><tr><th>Name</th><th>Exact TVD</th><th>Min TVD</th><th>Max TVD</th><th>Max Inc</th><th>Max DLS</th></tr>${casingRows||'<tr><td colspan="6">No casing points recorded.</td></tr>'}</table><h2>Anti-collision</h2><table><tr><th>Offset</th><th>Subject MD</th><th>Offset MD</th><th>Centre Distance</th><th>SF</th><th>Status</th></tr>${collisionRows||'<tr><td colspan="6">No anti-collision result recorded.</td></tr>'}</table><h2>Assumptions</h2><ul>${assumptions}</ul><h2>Survey</h2><table><tr><th>MD</th><th>Inc</th><th>Az</th><th>TVD</th><th>North</th><th>East</th><th>DLS</th></tr>${rows}</table><p class="small">Survey table limited to 500 stations in PDF. XLSX export contains the full calculated survey.</p></body></html>`;
  const browser=await puppeteer.launch({headless:true,args:["--no-sandbox"]});try{const page=await browser.newPage();await page.setContent(html,{waitUntil:"networkidle0"});const pdf=await page.pdf({format:"A4",printBackground:true,margin:{top:"18mm",right:"12mm",bottom:"18mm",left:"12mm"}});return new NextResponse(pdf,{headers:{"Content-Type":"application/pdf","Content-Disposition":`attachment; filename="${data.well.name.replace(/[^a-z0-9_-]+/gi,"-")}-trajectory.pdf"`}});}finally{await browser.close();}
}
