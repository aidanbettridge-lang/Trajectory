export type Vec3={north:number;east:number;tvd:number};
export type SurveyStation={
  md:number;inc:number;azi:number;tvd:number;north:number;east:number;verticalSection:number;dls:number;buildRate:number;turnRate:number;label?:string;vsAzimuth?:number;vsOriginNorth?:number;vsOriginEast?:number;
};
export type SurveyInput={md:number;inc:number;azi:number;label?:string};
export type TargetInput={id?:string;name:string;north:number;east:number;tvd:number;tolerance?:number;incMin?:number;incMax?:number;aziMin?:number;aziMax?:number;isHard?:boolean};
export type FormationInput={id?:string;name:string;type?:"horizontal"|"planar";topTvd:number;baseTvd:number;referenceNorth?:number;referenceEast?:number;referenceTopTvd?:number;referenceBaseTvd?:number;strike?:number;dip?:number;dipDirection?:number;incMin?:number;incMax?:number;maxDls?:number;colour?:string};
export type CasingPointInput={name:string;minTvd?:number;maxTvd?:number;exactTvd?:number;maxInc?:number;maxDls?:number;minTangent?:number};
export type ConstraintInput={id?:string;name:string;category:string;isHard:boolean;priority?:number;scope?:Record<string,unknown>;rule:Record<string,unknown>};
export type ValidationIssue={severity:"critical"|"warning"|"information";code:string;message:string;stationMd?:number;constraintId?:string};
export type CandidateMetrics={totalMd:number;maxDls:number;maxInc:number;cumulativeDogleg:number;tortuosity:number;reservoirExposure:number;minimumOffsetDistance:number|null;hardViolations:number;softViolations:number;directionalComplexity:number;score:number};
export type TrajectoryCandidate={id:string;name:string;survey:SurveyStation[];metrics:CandidateMetrics;issues:ValidationIssue[];design:Record<string,number|string>};
export type OffsetSurvey={id:string;name:string;stations:SurveyStation[];qualityClass?:string;uncertainty?:Record<string,unknown>};
export type ManualSectionInput={
  id?:string;name?:string;type:"vertical"|"hold"|"tangent"|"build"|"drop"|"turn"|"build-turn";length:number;endInc?:number;endAzi?:number;buildRate?:number;turnRate?:number;label?:string;
};
export type WaypointInput={id?:string;name:string;north:number;east:number;tvd:number;tolerance:number;incMin?:number;incMax?:number;aziMin?:number;aziMax?:number;isHard?:boolean};
