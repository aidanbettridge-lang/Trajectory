import type {FormationInput,SurveyStation} from "./types";
const R=Math.PI/180;
/** Return formation top/base TVD at a North/East point. Positive dip deepens in dipDirection. */
export function formationBoundsAt(f:FormationInput,north:number,east:number){
  if(f.type!=="planar"||f.referenceNorth==null||f.referenceEast==null||f.dip==null)return{topTvd:f.topTvd,baseTvd:f.baseTvd};
  const dir=(f.dipDirection??((f.strike??0)+90))*R,along=(north-f.referenceNorth)*Math.cos(dir)+(east-f.referenceEast)*Math.sin(dir),dz=along*Math.tan(f.dip*R);
  return{topTvd:(f.referenceTopTvd??f.topTvd)+dz,baseTvd:(f.referenceBaseTvd??f.baseTvd)+dz};
}
export function stationFormation(st:SurveyStation,formations:FormationInput[]){return formations.find(f=>{const b=formationBoundsAt(f,st.north,st.east);return st.tvd>=Math.min(b.topTvd,b.baseTvd)&&st.tvd<=Math.max(b.topTvd,b.baseTvd);});}
export function stationInsideFormation(st:SurveyStation,f:FormationInput){const b=formationBoundsAt(f,st.north,st.east);return st.tvd>=Math.min(b.topTvd,b.baseTvd)&&st.tvd<=Math.max(b.topTvd,b.baseTvd);}
export function formationExposure(survey:SurveyStation[],formation:FormationInput){let md=0;for(let i=1;i<survey.length;i++){const a=survey[i-1],b=survey[i],mid={...a,md:(a.md+b.md)/2,tvd:(a.tvd+b.tvd)/2,north:(a.north+b.north)/2,east:(a.east+b.east)/2,inc:(a.inc+b.inc)/2,azi:(a.azi+b.azi)/2} as SurveyStation;if(stationInsideFormation(mid,formation))md+=b.md-a.md;}return md;}
export function formationIntersections(survey:SurveyStation[],formations:FormationInput[]){return formations.map(f=>{const inside=survey.filter(s=>stationInsideFormation(s,f));return{name:f.name,entry:inside[0]??null,exit:inside.at(-1)??null,exposure:formationExposure(survey,f)};});}
export function apparentFormationThicknessAtStation(st:SurveyStation,f:FormationInput){const b=formationBoundsAt(f,st.north,st.east),vertical=Math.abs(b.baseTvd-b.topTvd),dip=(f.dip??0)*R,inc=st.inc*R,relAzi=((st.azi-(f.dipDirection??((f.strike??0)+90)))*R),cosNormal=Math.abs(Math.cos(inc)*Math.cos(dip)+Math.sin(inc)*Math.sin(dip)*Math.cos(relAzi));return cosNormal<1e-8?Infinity:vertical/cosNormal;}
