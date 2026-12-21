import {NextResponse} from "next/server";
const disabled=()=>NextResponse.json({error:"This legacy endpoint is disabled in v0.2.0. Use the standalone design workspace; advanced and WellLens functionality is deferred."},{status:410});
export async function POST(){return disabled();}
export async function GET(){return disabled();}
