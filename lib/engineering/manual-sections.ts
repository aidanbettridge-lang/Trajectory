import {minimumCurvature} from "./minimum-curvature";
import type {ManualSectionInput,SurveyInput,SurveyStation} from "./types";
const norm=(a:number)=>((a%360)+360)%360;
function shortestDelta(a:number,b:number){let d=norm(b)-norm(a);if(d>180)d-=360;if(d<-180)d+=360;return d;}
export function buildManualTrajectory(sections:ManualSectionInput[],opts?:{startMd?:number;startInc?:number;startAzi?:number;startNorth?:number;startEast?:number;startTvd?:number;stationStep?:number;dlsBase?:number;verticalSectionAzimuth?:number}):SurveyStation[]{
  const base=opts?.dlsBase??30,step=Math.max(1,opts?.stationStep??30);let md=opts?.startMd??0,inc=opts?.startInc??0,azi=norm(opts?.startAzi??0);const rows:SurveyInput[]=[{md,inc,azi,label:"Surface"}];
  for(const [idx,s] of sections.entries()){
    const length=Number(s.length);if(!(length>0))throw new Error(`Manual section ${idx+1} must have a positive length.`);
    const startMd=md,startInc=inc,startAzi=azi,type=s.type;
    let endInc=startInc,endAzi=startAzi;
    if(type==="vertical"){endInc=0;}
    if(type==="build"||type==="drop"||type==="build-turn"){
      if(Number.isFinite(s.endInc))endInc=Math.max(0,Math.min(180,Number(s.endInc)));
      else if(Number.isFinite(s.buildRate)){const sign=type==="drop"?-1:1;endInc=Math.max(0,Math.min(180,startInc+sign*Math.abs(Number(s.buildRate))*length/base));}
      else throw new Error(`${s.name||`Section ${idx+1}`}: end inclination or build/drop rate is required.`);
    }
    if(type==="turn"||type==="build-turn"){
      if(Number.isFinite(s.endAzi))endAzi=norm(Number(s.endAzi));
      else if(Number.isFinite(s.turnRate))endAzi=norm(startAzi+Number(s.turnRate)*length/base);
      else throw new Error(`${s.name||`Section ${idx+1}`}: end azimuth or turn rate is required.`);
    }
    const da=shortestDelta(startAzi,endAzi);
    for(let d=Math.min(step,length);d<length-1e-9;d+=step){const f=d/length;rows.push({md:startMd+d,inc:startInc+(endInc-startInc)*f,azi:norm(startAzi+da*f)});}
    md=startMd+length;inc=endInc;azi=endAzi;rows.push({md,inc,azi,label:s.label||s.name||`${type} ${idx+1}`});
  }
  return minimumCurvature(rows,{startNorth:opts?.startNorth,startEast:opts?.startEast,startTvd:opts?.startTvd,verticalSectionAzimuth:opts?.verticalSectionAzimuth??azi,dlsBase:base});
}
