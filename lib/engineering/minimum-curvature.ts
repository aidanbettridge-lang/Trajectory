import type {SurveyInput,SurveyStation} from "./types";
const R=Math.PI/180;
const normAzi=(a:number)=>((a%360)+360)%360;
const safeRatio=(dogleg:number)=>Math.abs(dogleg)<1e-10?1+dogleg*dogleg/12:2/dogleg*Math.tan(dogleg/2);
export function doglegRadians(a:SurveyInput,b:SurveyInput){
  const i1=a.inc*R,i2=b.inc*R,da=(normAzi(b.azi)-normAzi(a.azi))*R;
  const c=Math.cos(i1)*Math.cos(i2)+Math.sin(i1)*Math.sin(i2)*Math.cos(da);
  return Math.acos(Math.max(-1,Math.min(1,c)));
}
export function minimumCurvature(inputs:SurveyInput[],opts?:{startNorth?:number;startEast?:number;startTvd?:number;verticalSectionAzimuth?:number;dlsBase?:number}):SurveyStation[]{
  if(inputs.length===0)return[];
  const sorted=inputs.slice().sort((a,b)=>a.md-b.md);
  for(let i=1;i<sorted.length;i++)if(!(sorted[i].md>sorted[i-1].md))throw new Error("Measured depth must increase strictly.");
  const vsAzi=(opts?.verticalSectionAzimuth??sorted[sorted.length-1].azi)*R,base=opts?.dlsBase??30;
  const out:SurveyStation[]=[];
  let north=opts?.startNorth??0,east=opts?.startEast??0,tvd=opts?.startTvd??0;
  out.push({md:sorted[0].md,inc:sorted[0].inc,azi:normAzi(sorted[0].azi),north,east,tvd,verticalSection:north*Math.cos(vsAzi)+east*Math.sin(vsAzi),dls:0,buildRate:0,turnRate:0,label:sorted[0].label});
  for(let i=1;i<sorted.length;i++){
    const a=sorted[i-1],b=sorted[i],delta=b.md-a.md;if(delta<=0)throw new Error("Invalid MD interval.");
    const i1=a.inc*R,i2=b.inc*R,a1=normAzi(a.azi)*R,a2=normAzi(b.azi)*R,dl=doglegRadians(a,b),rf=safeRatio(dl);
    north+=delta/2*(Math.sin(i1)*Math.cos(a1)+Math.sin(i2)*Math.cos(a2))*rf;
    east+=delta/2*(Math.sin(i1)*Math.sin(a1)+Math.sin(i2)*Math.sin(a2))*rf;
    tvd+=delta/2*(Math.cos(i1)+Math.cos(i2))*rf;
    let da=normAzi(b.azi)-normAzi(a.azi);if(da>180)da-=360;if(da<-180)da+=360;
    out.push({md:b.md,inc:b.inc,azi:normAzi(b.azi),north,east,tvd,verticalSection:north*Math.cos(vsAzi)+east*Math.sin(vsAzi),dls:dl/R/delta*base,buildRate:(b.inc-a.inc)/delta*base,turnRate:da/delta*base,label:b.label});
  }
  return out;
}
export function interpolateStation(a:SurveyStation,b:SurveyStation,md:number,dlsBase=30):SurveyStation{
  if(md<=a.md)return{...a};if(md>=b.md)return{...b};
  const f=(md-a.md)/(b.md-a.md),inc=a.inc+(b.inc-a.inc)*f;
  let da=b.azi-a.azi;if(da>180)da-=360;if(da<-180)da+=360;const azi=normAzi(a.azi+da*f);
  const calc=minimumCurvature([{md:a.md,inc:a.inc,azi:a.azi},{md,inc,azi}],{startNorth:a.north,startEast:a.east,startTvd:a.tvd,verticalSectionAzimuth:Math.atan2(Math.sin(b.azi*R),Math.cos(b.azi*R))/R,dlsBase});
  return calc[1];
}
export function densifySurvey(survey:SurveyStation[],step=10):SurveyStation[]{
  if(survey.length<2)return survey.slice();const out:SurveyStation[]=[survey[0]];
  for(let i=1;i<survey.length;i++){const a=survey[i-1],b=survey[i];for(let md=a.md+step;md<b.md-1e-9;md+=step)out.push(interpolateStation(a,b,md));out.push(b);}return out;
}
