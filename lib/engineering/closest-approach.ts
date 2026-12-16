import type {OffsetSurvey,SurveyStation} from "./types";
type Closest={subjectMd:number;offsetMd:number;distance:number;horizontal:number;vertical:number;subject:SurveyStation;offset:SurveyStation};
function lerp(a:SurveyStation,b:SurveyStation,t:number):SurveyStation{return{md:a.md+(b.md-a.md)*t,inc:a.inc+(b.inc-a.inc)*t,azi:a.azi+(b.azi-a.azi)*t,tvd:a.tvd+(b.tvd-a.tvd)*t,north:a.north+(b.north-a.north)*t,east:a.east+(b.east-a.east)*t,verticalSection:a.verticalSection+(b.verticalSection-a.verticalSection)*t,dls:a.dls+(b.dls-a.dls)*t,buildRate:a.buildRate+(b.buildRate-a.buildRate)*t,turnRate:a.turnRate+(b.turnRate-a.turnRate)*t};}
function segmentClosest(a0:SurveyStation,a1:SurveyStation,b0:SurveyStation,b1:SurveyStation){const p=[a0.north,a0.east,a0.tvd],q=[b0.north,b0.east,b0.tvd],u=[a1.north-a0.north,a1.east-a0.east,a1.tvd-a0.tvd],v=[b1.north-b0.north,b1.east-b0.east,b1.tvd-b0.tvd],w=[p[0]-q[0],p[1]-q[1],p[2]-q[2]],dot=(x:number[],y:number[])=>x[0]*y[0]+x[1]*y[1]+x[2]*y[2],A=dot(u,u),B=dot(u,v),C=dot(v,v),D=dot(u,w),E=dot(v,w),den=A*C-B*B;let s=den<1e-12?0:(B*E-C*D)/den,t=den<1e-12?(C?E/C:0):(A*E-B*D)/den;s=Math.max(0,Math.min(1,s));t=Math.max(0,Math.min(1,t));for(let k=0;k<2;k++){t=C?Math.max(0,Math.min(1,(B*s+E)/C)):0;s=A?Math.max(0,Math.min(1,(B*t-D)/A)):0;}const sa=lerp(a0,a1,s),ob=lerp(b0,b1,t),dn=sa.north-ob.north,de=sa.east-ob.east,dv=sa.tvd-ob.tvd;return{subject:sa,offset:ob,distance:Math.hypot(dn,de,dv),horizontal:Math.hypot(dn,de),vertical:Math.abs(dv)};}
export function closestApproach(subject:SurveyStation[],offset:SurveyStation[]):Closest|null{if(subject.length<2||offset.length<2)return null;let best:Closest|null=null;for(let i=1;i<subject.length;i++)for(let j=1;j<offset.length;j++){const x=segmentClosest(subject[i-1],subject[i],offset[j-1],offset[j]);if(!best||x.distance<best.distance)best={subjectMd:x.subject.md,offsetMd:x.offset.md,distance:x.distance,horizontal:x.horizontal,vertical:x.vertical,subject:x.subject,offset:x.offset};}return best;}
export type OffsetScanResult=Closest&{offsetSurvey:OffsetSurvey};
export function scanOffsets(subject:SurveyStation[],offsets:OffsetSurvey[]):OffsetScanResult[]{
  const results:OffsetScanResult[]=[];
  for(const offsetSurvey of offsets){
    const closest=closestApproach(subject,offsetSurvey.stations);
    if(closest)results.push({...closest,offsetSurvey});
  }
  return results.sort((a,b)=>a.distance-b.distance);
}
