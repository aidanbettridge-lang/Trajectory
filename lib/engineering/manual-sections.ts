import {minimumCurvature} from "./minimum-curvature";
import type {ManualSectionInput,SurveyInput,SurveyStation} from "./types";
const norm=(a:number)=>((a%360)+360)%360;
function shortestDelta(a:number,b:number){let d=norm(b)-norm(a);if(d>180)d-=360;if(d<-180)d+=360;return d;}
export function buildManualTrajectory(sections:ManualSectionInput[],opts?:{startMd?:number;startInc?:number;startAzi?:number;startNorth?:number;startEast?:number;startTvd?:number;stationStep?:number;dlsBase?:number;verticalSectionAzimuth?:number}):SurveyStation[]{
  const base=opts?.dlsBase??30,step=opts?.stationStep??30;if(!Number.isFinite(step)||step<=0||!Number.isFinite(base)||base<=0||sections.length>100)throw new Error("Invalid section count, station step or rate base.");let md=opts?.startMd??0,inc=opts?.startInc??0,azi=norm(opts?.startAzi??0);const rows:SurveyInput[]=[{md,inc,azi,label:"Surface"}];
  for(const [idx,s] of sections.entries()){
    const length=Number(s.length);if(!Number.isFinite(length)||!(length>0)||length/step>10000)throw new Error(`Manual section ${idx+1} must have a positive length.`);
    const startMd=md,startInc=inc,startAzi=azi,type=s.type;
    let endInc=startInc,endAzi=startAzi;
    if(type==="vertical"){if(startInc!==0)throw new Error("Vertical section must start vertical; use a drop section first.");endInc=0;}
    if(type==="build"||type==="drop"||type==="build-turn"){
      if(Number.isFinite(s.endInc))endInc=Number(s.endInc);
      else if(Number.isFinite(s.buildRate)){const sign=type==="drop"?-1:1;endInc=startInc+sign*Math.abs(Number(s.buildRate))*length/base;}
      else throw new Error(`${s.name||`Section ${idx+1}`}: end inclination or build/drop rate is required.`);
    }
    if(type==="turn"||type==="build-turn"){
      if(Number.isFinite(s.endAzi))endAzi=norm(Number(s.endAzi));
      else if(Number.isFinite(s.turnRate))endAzi=norm(startAzi+Number(s.turnRate)*length/base);
      else throw new Error(`${s.name||`Section ${idx+1}`}: end azimuth or turn rate is required.`);
    }
    if(!Number.isFinite(endInc)||endInc<0||endInc>180||type==="build"&&endInc<startInc||type==="drop"&&endInc>startInc)throw new Error(`Section ${idx+1}: inconsistent inclination/type.`);if(rows.length+Math.ceil(length/step)>20000)throw new Error("Survey station limit exceeded.");const da=(type==="turn"||type==="build-turn")&&s.endAzi==null&&s.turnRate!=null?s.turnRate*length/base:shortestDelta(startAzi,endAzi);if(Math.abs(da)>180&&Math.abs(da)*step/length>=180)throw new Error("Turn subdivision must be less than 180 degrees.");if(type==="turn"&&Math.abs(Math.sin(startInc*Math.PI/180))<1e-8&&Math.abs(da)>1e-8)throw new Error("Cannot turn at a vertical tangent; define a departure build direction.");
    for(let d=Math.min(step,length);d<length-1e-9;d+=step){const f=d/length;rows.push({md:startMd+d,inc:startInc+(endInc-startInc)*f,azi:norm(startAzi+da*f)});}
    md=startMd+length;inc=endInc;azi=endAzi;rows.push({md,inc,azi,label:s.label||s.name||`${type} ${idx+1}`});
  }
  return minimumCurvature(rows,{startNorth:opts?.startNorth,startEast:opts?.startEast,startTvd:opts?.startTvd,verticalSectionAzimuth:opts?.verticalSectionAzimuth??azi,dlsBase:base});
}
