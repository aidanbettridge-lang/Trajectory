import {solveJProfile} from "./trajectory-sections";
import {evaluateConstraints} from "./constraints";
import {directionalComplexity,cumulativeDogleg,tortuosityIndex} from "./complexity";
import {formationExposure} from "./formations";
import {scanOffsets} from "./closest-approach";
import {evaluateSpatialConstraints,evaluateFaults,type ExclusionVolume,type PlaneFault,type Polygon2D} from "./spatial";
import type {CasingPointInput,FormationInput,OffsetSurvey,SurveyStation,TargetInput,TrajectoryCandidate,WaypointInput} from "./types";

export type SolverInput={
  target:TargetInput;
  kopRange:{min:number;max:number;step:number};
  buildRates:number[];
  maxDls:number;
  maxInc?:number;
  aziMin?:number;
  aziMax?:number;
  formations?:FormationInput[];
  casing?:CasingPointInput[];
  waypoints?:WaypointInput[];
  offsets?:OffsetSurvey[];
  insideBoundary?:Polygon2D;
  outsideBoundaries?:{name:string;polygon:Polygon2D;buffer?:number}[];
  exclusions?:ExclusionVolume[];
  faults?:PlaneFault[];
  stationStep?:number;
  objectiveWeights?:Partial<{md:number;dls:number;complexity:number;clearance:number;reservoir:number}>;
};

export type CandidateContext=Omit<SolverInput,"kopRange"|"buildRates"|"stationStep">;

export function evaluateTrajectoryCandidate(survey:SurveyStation[],context:CandidateContext,design:Record<string,number|string>={},id="candidate",name="Candidate"):TrajectoryCandidate{
  if(!survey.length)throw new Error("Cannot evaluate an empty trajectory.");
  const scans=scanOffsets(survey,context.offsets??[]),minOff=scans[0]?.distance??null;
  const issues=[
    ...evaluateConstraints({survey,formations:context.formations,casing:context.casing,waypoints:context.waypoints,target:context.target,maxDls:context.maxDls,maxInc:context.maxInc,aziMin:context.aziMin,aziMax:context.aziMax}),
    ...evaluateSpatialConstraints(survey,{insideBoundary:context.insideBoundary,outsideBoundaries:context.outsideBoundaries,exclusions:context.exclusions}),
    ...evaluateFaults(survey,context.faults??[])
  ];
  const hard=issues.filter(x=>x.severity==="critical").length,maxDls=Math.max(...survey.map(s=>Math.abs(s.dls))),maxInc=Math.max(...survey.map(s=>s.inc)),reservoir=(context.formations??[]).filter(f=>/reservoir|pay|target/i.test(f.name)).reduce((a,f)=>a+formationExposure(survey,f),0),complex=directionalComplexity(survey,minOff),w={md:1,dls:25,complexity:3,clearance:20,reservoir:1,...context.objectiveWeights},totalMd=survey.at(-1)!.md,clearPenalty=minOff==null?0:1000/Math.max(1,minOff),score=totalMd*w.md+maxDls*w.dls+complex.score*w.complexity+clearPenalty*w.clearance-reservoir*w.reservoir;
  return{id,name,survey,issues,design,metrics:{totalMd,maxDls,maxInc,cumulativeDogleg:cumulativeDogleg(survey),tortuosity:tortuosityIndex(survey),reservoirExposure:reservoir,minimumOffsetDistance:minOff,hardViolations:hard,softViolations:issues.filter(x=>x.severity==="warning").length,directionalComplexity:complex.score,score}};
}

export function generateCandidates(input:SolverInput):TrajectoryCandidate[]{
  const candidates:TrajectoryCandidate[]=[];let index=0;
  for(let kop=input.kopRange.min;kop<=input.kopRange.max+1e-9;kop+=input.kopRange.step){
    for(const br of input.buildRates){
      const result=solveJProfile({target:input.target,kopMd:kop,buildRate:br,stationStep:input.stationStep??30});
      if(!result.feasible)continue;
      const c=evaluateTrajectoryCandidate(result.survey,input,result.design,`candidate-${++index}`,`Plan ${String(index).padStart(2,"0")}`);
      if(c.metrics.hardViolations)continue;
      candidates.push(c);
    }
  }
  candidates.sort((a,b)=>a.metrics.score-b.metrics.score);if(candidates[0])candidates[0].name="Recommended";return candidates.slice(0,20);
}

export function explainCandidate(best:TrajectoryCandidate,all:TrajectoryCandidate[]){
  const shortest=all.slice().sort((a,b)=>a.metrics.totalMd-b.metrics.totalMd)[0],lowestDls=all.slice().sort((a,b)=>a.metrics.maxDls-b.metrics.maxDls)[0];const parts=["All hard constraints are satisfied."];
  if(shortest&&shortest.id!==best.id)parts.push(`It is ${(best.metrics.totalMd-shortest.metrics.totalMd).toFixed(0)} m longer than the shortest feasible solution.`);
  if(lowestDls&&lowestDls.id!==best.id)parts.push(`Its maximum DLS is ${best.metrics.maxDls.toFixed(2)}°/30 m versus ${lowestDls.metrics.maxDls.toFixed(2)}°/30 m for the lowest-DLS option.`);
  if(best.metrics.minimumOffsetDistance!=null)parts.push(`Minimum geometric offset clearance is ${best.metrics.minimumOffsetDistance.toFixed(1)} m.`);
  return parts.join(" ");
}

export function diagnoseInfeasible(input:SolverInput){
  const probes:{survey:SurveyStation[];design:Record<string,number|string>;issues:ReturnType<typeof evaluateConstraints>;maxDls:number;targetError:number}[]=[];
  const relaxedTarget={...input.target,tolerance:Math.max(input.target.tolerance??20,5000),isHard:false};
  for(let kop=input.kopRange.min;kop<=input.kopRange.max+1e-9;kop+=input.kopRange.step)for(const br of input.buildRates){const r=solveJProfile({target:relaxedTarget,kopMd:kop,buildRate:br,stationStep:input.stationStep??30});if(!r.feasible)continue;const issues=evaluateConstraints({survey:r.survey,formations:input.formations,casing:input.casing,waypoints:input.waypoints,target:input.target,maxDls:input.maxDls,maxInc:input.maxInc,aziMin:input.aziMin,aziMax:input.aziMax}),last=r.survey.at(-1)!,err=Math.hypot(last.north-input.target.north,last.east-input.target.east,last.tvd-input.target.tvd);probes.push({survey:r.survey,design:r.design,issues,maxDls:Math.max(...r.survey.map(s=>Math.abs(s.dls))),targetError:err});}
  if(!probes.length)return{summary:"No trajectory geometry could be generated across the current KOP/build-rate search space.",suggestions:["Expand the KOP range, permit a different build-rate range, or review target position."]};
  const targetFeasible=probes.filter(x=>x.targetError<=(input.target.tolerance??10)),minDls=Math.min(...targetFeasible.map(x=>x.maxDls)),bestTarget=probes.slice().sort((a,b)=>a.targetError-b.targetError)[0],codes=new Map<string,number>();for(const p of targetFeasible)for(const i of p.issues)codes.set(i.code,(codes.get(i.code)||0)+1);const suggestions:string[]=[];
  if(Number.isFinite(minDls)&&minDls>input.maxDls+1e-6)suggestions.push(`Minimum maximum DLS observed for a target-intersecting profile is approximately ${minDls.toFixed(2)}°/30 m versus the active ${input.maxDls.toFixed(2)}°/30 m limit.`);
  if(bestTarget.targetError>(input.target.tolerance??10))suggestions.push(`Closest geometric solution misses the target centre by ${bestTarget.targetError.toFixed(1)} m; current tolerance is ${(input.target.tolerance??10).toFixed(1)} m.`);
  const common=[...codes.entries()].sort((a,b)=>b[1]-a[1]).slice(0,3);for(const [code] of common){const sample=targetFeasible.flatMap(x=>x.issues).find(i=>i.code===code);if(sample)suggestions.push(sample.message);}
  if(!suggestions.length)suggestions.push("The active hard constraints conflict within the current solver search space. Review formation, casing, waypoint, inclination and azimuth limits.");
  return{summary:"No feasible trajectory satisfies all active hard constraints.",suggestions};
}
