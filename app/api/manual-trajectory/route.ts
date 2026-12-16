import {NextResponse} from "next/server";
import {requirePlan} from "@/lib/auth/access";
import {buildManualTrajectory} from "@/lib/engineering/manual-sections";
import {evaluateTrajectoryCandidate} from "@/lib/engineering/solver";
export async function POST(req:Request){
  const b=await req.json();await requirePlan(String(b.planId),true);
  try{
    const survey=buildManualTrajectory(b.sections||[],b.options||{}),candidate=evaluateTrajectoryCandidate(survey,b.context||{}, {mode:"manual",sectionCount:(b.sections||[]).length},"manual","Manual design");
    return NextResponse.json({candidate});
  }catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Manual trajectory calculation failed."},{status:422})}
}
