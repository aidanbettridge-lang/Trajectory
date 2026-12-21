import type {SurveyInput,SurveyStation,Vec3} from './types';
const R=Math.PI/180;
export const normAzi=(a:number)=>((a%360)+360)%360;
export const azDelta=(a:number,b:number)=>((b-a+540)%360+360)%360-180;
type V=[number,number,number];
const dot=(a:V,b:V)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a:V,b:V):V=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const tangent=(s:SurveyInput):V=>[Math.sin(s.inc*R)*Math.cos(s.azi*R),Math.sin(s.inc*R)*Math.sin(s.azi*R),Math.cos(s.inc*R)];
export function doglegRadians(a:SurveyInput,b:SurveyInput){const u=tangent(a),v=tangent(b);return Math.atan2(Math.hypot(...cross(u,v)),dot(u,v));}
export type CurvatureOptions={startNorth?:number;startEast?:number;startTvd?:number;verticalSectionAzimuth?:number;dlsBase?:number};
export function validateSurvey(inputs:SurveyInput[]){if(!Array.isArray(inputs)||inputs.length<1||inputs.length>20000)throw new Error('Survey requires 1–20,000 stations.');for(let i=0;i<inputs.length;i++){const s=inputs[i];if(!s||![s.md,s.inc,s.azi].every(x=>typeof x==='number'&&Number.isFinite(x))||s.md<0||s.inc<0||s.inc>180||s.azi<0||s.azi>360)throw new Error(`Station ${i+1}: finite MD ≥ 0, Inc 0–180 and Az 0–360 required.`);if(i&&s.md<=inputs[i-1].md)throw new Error(`Station ${i+1}: MD must strictly increase; no automatic sorting.`);}}
export function minimumCurvature(inputs:SurveyInput[],opts:CurvatureOptions={}):SurveyStation[]{
 if(!inputs.length)return [];validateSurvey(inputs);const base=opts.dlsBase??30,vs=(opts.verticalSectionAzimuth??inputs.at(-1)!.azi)*R;
 if(!Number.isFinite(base)||base<=0||!Number.isFinite(vs))throw new Error('Invalid rate base or vertical-section bearing.');
 if(inputs[0].md!==0&&[opts.startNorth,opts.startEast,opts.startTvd].some(v=>v==null))throw new Error('Nonzero first MD requires explicit tie-on N/E/TVD.');
 const n0=opts.startNorth??0,e0=opts.startEast??0,t0=opts.startTvd??0;if(![n0,e0,t0].every(Number.isFinite))throw new Error('Invalid tie-on coordinates.');
 let n=n0,e=e0,t=t0;const out:SurveyStation[]=[{...inputs[0],azi:normAzi(inputs[0].azi),north:n,east:e,tvd:t,verticalSection:0,vsAzimuth:vs/R,vsOriginNorth:n0,vsOriginEast:e0,dls:0,buildRate:0,turnRate:0}];
 for(let i=1;i<inputs.length;i++){const a=inputs[i-1],b=inputs[i],L=b.md-a.md,beta=doglegRadians(a,b);if(Math.PI-beta<1e-8)throw new Error(`Station ${i+1}: antiparallel tangents define an ambiguous arc.`);const u=tangent(a),v=tangent(b),rf=beta<1e-6?1+beta*beta/12+beta**4/120:2*Math.tan(beta/2)/beta;n+=L*rf*(u[0]+v[0])/2;e+=L*rf*(u[1]+v[1])/2;t+=L*rf*(u[2]+v[2])/2;out.push({...b,azi:normAzi(b.azi),north:n,east:e,tvd:t,verticalSection:(n-n0)*Math.cos(vs)+(e-e0)*Math.sin(vs),vsAzimuth:vs/R,vsOriginNorth:n0,vsOriginEast:e0,dls:beta/R*base/L,buildRate:(b.inc-a.inc)*base/L,turnRate:Math.abs(Math.sin(a.inc*R)*Math.sin(b.inc*R))<1e-12?0:azDelta(a.azi,b.azi)*base/L});}
 return out;
}
/** Circular arc with analytic tangent and position. VS is projected from the original well origin. */
export function arc(a:SurveyStation,b:SurveyStation){const L=b.md-a.md;if(!(L>0))throw new Error('Invalid arc interval');const u=tangent(a),v=tangent(b),beta=doglegRadians(a,b);if(Math.PI-beta<1e-8)throw new Error('Ambiguous arc');const w:V=beta<1e-10?[0,0,0]:v.map((x,i)=>(x-Math.cos(beta)*u[i])/Math.sin(beta)) as V;const k=beta/L;
 const direction=(s:number):V=>u.map((x,i)=>x*Math.cos(k*s)+w[i]*Math.sin(k*s)) as V;
 const point=(s:number):V=>{const A=k===0?s:Math.abs(k*s)<1e-5?s*(1-(k*s)**2/6):Math.sin(k*s)/k,B=k===0?0:2*Math.sin(k*s/2)**2/k;return [a.north+u[0]*A+w[0]*B,a.east+u[1]*A+w[1]*B,a.tvd+u[2]*A+w[2]*B];};
 const extrema=(normal:V)=>{const A=dot(normal,u),B=dot(normal,w);if(k<1e-14||Math.hypot(A,B)<1e-14)return [];const phi=Math.atan2(-A,B);return [-2,-1,0,1,2,3].map(i=>(phi+i*Math.PI)/k).filter(s=>s>1e-9&&s<L-1e-9).sort((x,y)=>x-y);};
 const roots=(normal:V,level:number)=>{const xs=[0,...extrema(normal),L],out:number[]=[];for(let i=1;i<xs.length;i++){let lo=xs[i-1],hi=xs[i],f=dot(normal,point(lo))-level,g=dot(normal,point(hi))-level;if(Math.abs(f)<1e-8)out.push(lo);const endIsRoot=Math.abs(g)<1e-8;if(f*g<0){for(let j=0;j<50;j++){const m=(lo+hi)/2,h=dot(normal,point(m))-level;if(f*h<=0){hi=m;g=h;}else{lo=m;f=h;}}out.push((lo+hi)/2);}if(endIsRoot)out.push(xs[i]);}return [...new Set(out.map(x=>Math.round(x*1e8)/1e8))];};
 const tangentExtrema=()=>{if(k<1e-14)return [];const theta=Math.atan2(w[2],u[2]);return [-2,-1,0,1,2].map(i=>(theta+i*Math.PI)/k).filter(s=>s>0&&s<L);};
 const at=(s:number):SurveyStation=>{s=Math.max(0,Math.min(L,s));const p=point(s),d=direction(s),h=Math.hypot(d[0],d[1]),inc=Math.atan2(h,d[2])/R,azi=h<1e-10?normAzi(a.azi):normAzi(Math.atan2(d[1],d[0])/R),f=s/L;return{md:a.md+s,inc,azi,north:p[0],east:p[1],tvd:p[2],verticalSection:a.vsAzimuth!=null&&a.vsOriginNorth!=null&&a.vsOriginEast!=null?(p[0]-a.vsOriginNorth)*Math.cos(a.vsAzimuth*R)+(p[1]-a.vsOriginEast)*Math.sin(a.vsAzimuth*R):a.verticalSection+(b.verticalSection-a.verticalSection)*f,vsAzimuth:a.vsAzimuth,vsOriginNorth:a.vsOriginNorth,vsOriginEast:a.vsOriginEast,dls:b.dls,buildRate:b.buildRate,turnRate:b.turnRate,label:s===0?a.label:s===L?b.label:undefined};};
 const localRates=(s:number)=>{const d=direction(s),h=Math.hypot(d[0],d[1]),der=u.map((x,i)=>k*(-x*Math.sin(k*s)+w[i]*Math.cos(k*s))) as V;return{build:h<1e-8?null:-der[2]/h/R*30,turn:h<1e-8?null:(d[0]*der[1]-d[1]*der[0])/(h*h)/R*30};};
 return{L,beta,k,point,direction,at,roots,extrema,tangentExtrema,localRates};}
export function interpolateStation(a:SurveyStation,b:SurveyStation,md:number,_dlsBase=30){if(md<=a.md)return{...a};if(md>=b.md)return{...b};return arc(a,b).at(md-a.md);}
export function stationAtMd(s:SurveyStation[],md:number){if(!s.length||!Number.isFinite(md)||md<s[0].md||md>s.at(-1)!.md)throw new Error('MD outside survey.');let lo=0,hi=s.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(s[m].md<=md)lo=m;else hi=m;}return lo===hi?s[lo]:interpolateStation(s[lo],s[hi],md);}
export function stationsAtTvd(s:SurveyStation[],tvd:number){const out:SurveyStation[]=[];for(let i=1;i<s.length;i++){const a=arc(s[i-1],s[i]);for(const x of a.roots([0,0,1],tvd)){const p=a.at(x);if(!out.some(y=>Math.abs(y.md-p.md)<1e-6))out.push(p);}}return out;}
export function densifySurvey(survey:SurveyStation[],step=10):SurveyStation[]{if(!Number.isFinite(step)||step<=0)throw new Error('Positive finite interval required');if(survey.length<2)return survey.slice();if((survey.at(-1)!.md-survey[0].md)/step+survey.length>100000)throw new Error('Requested sampling exceeds limit');const out=[survey[0]];for(let i=1;i<survey.length;i++){const a=arc(survey[i-1],survey[i]);for(let x=step;x<a.L-1e-9;x+=step)out.push(a.at(x));out.push(survey[i]);}return out;}
