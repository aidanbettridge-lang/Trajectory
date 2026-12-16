import {minimumCurvature} from "./minimum-curvature";
import type {SurveyInput,SurveyStation,TargetInput} from "./types";
const R=Math.PI/180;
export type JProfileOptions={target:TargetInput;kopMd:number;buildRate:number;startMd?:number;startInc?:number;startAzi?:number;stationStep?:number;dlsBase?:number};
function closure(target:TargetInput){return Math.hypot(target.north,target.east);}
export function solveJProfile(opts:JProfileOptions):{survey:SurveyStation[];feasible:boolean;message?:string;design:Record<string,number>}{
  const base=opts.dlsBase??30,step=opts.stationStep??30,startMd=opts.startMd??0,startInc=opts.startInc??0;
  const targetDeparture=closure(opts.target),azi=targetDeparture<1e-9?(opts.startAzi??0):(Math.atan2(opts.target.east,opts.target.north)/R+360)%360;
  const tvdFromKop=opts.target.tvd-opts.kopMd,buildRadPerM=opts.buildRate*R/base;
  if(tvdFromKop<=0||buildRadPerM<=0)return{survey:[],feasible:false,message:"Target must be below KOP and build rate must be positive.",design:{kopMd:opts.kopMd,buildRate:opts.buildRate}};
  let best:{inc:number;hold:number;err:number}|null=null;
  for(let inc=0.25;inc<=89.75;inc+=0.25){
    const ir=inc*R,arcLen=ir/buildRadPerM,radius=1/buildRadPerM,arcTvd=radius*Math.sin(ir),arcDep=radius*(1-Math.cos(ir));
    const remTvd=tvdFromKop-arcTvd;if(remTvd<0)continue;
    const hold=remTvd/Math.max(1e-9,Math.cos(ir)),dep=arcDep+hold*Math.sin(ir),err=Math.abs(dep-targetDeparture);
    if(!best||err<best.err)best={inc,hold,err};
  }
  if(!best||best.err>Math.max(opts.target.tolerance??20,10))return{survey:[],feasible:false,message:`No simple J-profile satisfies the target within tolerance. Best departure error ${best?.err.toFixed(1)??"n/a"} m.`,design:{kopMd:opts.kopMd,buildRate:opts.buildRate}};
  const buildLen=best.inc*R/buildRadPerM,buildEndMd=opts.kopMd+buildLen,targetMd=buildEndMd+best.hold;
  const key:SurveyInput[]=[{md:startMd,inc:startInc,azi,label:"Surface"},{md:opts.kopMd,inc:startInc,azi,label:"KOP"},{md:buildEndMd,inc:best.inc,azi,label:"EOB"},{md:targetMd,inc:best.inc,azi,label:opts.target.name}];
  const dense:SurveyInput[]=[];
  for(let i=0;i<key.length-1;i++){
    const a=key[i],b=key[i+1];if(!dense.length)dense.push(a);
    const sectionLen=b.md-a.md;
    for(let md=a.md+step;md<b.md-1e-9;md+=step){const f=(md-a.md)/sectionLen;dense.push({md,inc:a.inc+(b.inc-a.inc)*f,azi});}
    dense.push(b);
  }
  return{survey:minimumCurvature(dense,{verticalSectionAzimuth:azi,dlsBase:base}),feasible:true,design:{kopMd:opts.kopMd,buildRate:opts.buildRate,tangentInc:best.inc,targetMd,azimuth:azi,targetError:best.err}};
}
export function projectHold(from:SurveyStation,distance:number,step=30){const input:SurveyInput[]=[{md:from.md,inc:from.inc,azi:from.azi}];for(let d=step;d<distance;d+=step)input.push({md:from.md+d,inc:from.inc,azi:from.azi});input.push({md:from.md+distance,inc:from.inc,azi:from.azi});return minimumCurvature(input,{startNorth:from.north,startEast:from.east,startTvd:from.tvd,verticalSectionAzimuth:from.azi});}
