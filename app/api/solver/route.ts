import {NextResponse} from "next/server";
import {requirePlan} from "@/lib/auth/access";
import {diagnoseInfeasible,generateCandidates,explainCandidate} from "@/lib/engineering/solver";
export async function POST(req:Request){const b=await req.json();await requirePlan(String(b.planId),true);try{const candidates=generateCandidates(b.input);const diagnostic=candidates.length?null:diagnoseInfeasible(b.input);return NextResponse.json({candidates,diagnostic,explanation:candidates[0]?explainCandidate(candidates[0],candidates):[diagnostic?.summary,...(diagnostic?.suggestions||[])].filter(Boolean).join(" ")});}catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Solver failed."},{status:422})}}
