import {env} from "@/lib/config/env";
import type {SurveyStation} from "@/lib/engineering/types";
type SurveyConfig={stations:SurveyStation[];errorModel?:string;startNev?:[number,number,number];header?:Record<string,unknown>};
async function call(path:string,body:unknown){if(!env.uncertainty.url)throw new Error("Uncertainty service is not configured. ISCWSA results are unavailable; no substitute values will be generated.");const r=await fetch(`${env.uncertainty.url}${path}`,{method:"POST",headers:{"Content-Type":"application/json",...(env.uncertainty.token?{Authorization:`Bearer ${env.uncertainty.token}`}:{})},body:JSON.stringify(body),cache:"no-store"});const data=await r.json();if(!r.ok)throw new Error(data.detail||"Uncertainty service failed.");return data;}
function payload(x:SurveyConfig){return{stations:x.stations.map(s=>({md:s.md,inc:s.inc,azi:s.azi})),start_nev:x.startNev??[x.stations[0]?.north??0,x.stations[0]?.east??0,x.stations[0]?.tvd??0],error_model:x.errorModel??"ISCWSA MWD Rev5.11",header:x.header??{name:"well",azi_reference:"grid"}};}
export const calculateEou=(survey:SurveyConfig)=>call("/eou",payload(survey));
export const calculateClearance=(subject:SurveyConfig,offset:SurveyConfig)=>call("/clearance",{subject:payload(subject),offset:payload(offset)});
