import {redirect} from "next/navigation";
import {prisma} from "@/lib/db/prisma";
import {env} from "@/lib/config/env";
import {createSupabaseServerClient} from "@/lib/supabase/server";

export type AppSession={userId:string;email:string;name:string;orgId:string;orgName:string;role:string};
const slugify=(v:string)=>v.toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"organisation";

async function demoSession():Promise<AppSession>{
  const org=await prisma.organisation.upsert({
    where:{slug:slugify(env.demo.organisation)},
    update:{},
    create:{name:env.demo.organisation,slug:slugify(env.demo.organisation),entitlements:{create:{product:"trajectory",status:"beta",source:"demo"}}}
  });
  const user=await prisma.user.upsert({where:{email:env.demo.email},update:{name:env.demo.name},create:{email:env.demo.email,name:env.demo.name}});
  const membership=await prisma.membership.upsert({where:{userId_orgId:{userId:user.id,orgId:org.id}},update:{status:"active"},create:{userId:user.id,orgId:org.id,role:"owner",status:"active"}});
  return{userId:user.id,email:user.email,name:user.name,orgId:org.id,orgName:org.name,role:membership.role};
}

async function supabaseSession():Promise<AppSession|null>{
  const sb=await createSupabaseServerClient();
  const {data:{user}}=await sb.auth.getUser();
  if(!user?.email)return null;
  const appUser=await prisma.user.upsert({where:{email:user.email.toLowerCase()},update:{supabaseUserId:user.id,name:(user.user_metadata?.full_name||user.user_metadata?.name||user.email).toString()},create:{email:user.email.toLowerCase(),name:(user.user_metadata?.full_name||user.user_metadata?.name||user.email).toString(),supabaseUserId:user.id}});
  let membership=await prisma.membership.findFirst({where:{userId:appUser.id,status:"active"},include:{org:true},orderBy:{createdAt:"asc"}});
  if(!membership){
    const base=(appUser.name||appUser.email.split("@")[0])+" Workspace";
    let slug=slugify(base); let n=1;
    while(await prisma.organisation.findUnique({where:{slug}})){slug=`${slugify(base)}-${++n}`;}
    const org=await prisma.organisation.create({data:{name:base,slug,entitlements:{create:{product:"trajectory",status:env.betaMode?"beta":"trial",source:env.betaMode?"beta":"signup"}}}});
    membership=await prisma.membership.create({data:{userId:appUser.id,orgId:org.id,role:"owner",status:"active"},include:{org:true}});
  }
  return{userId:appUser.id,email:appUser.email,name:appUser.name,orgId:membership.orgId,orgName:membership.org.name,role:membership.role};
}

export async function getSession():Promise<AppSession|null>{
  if(env.authMode==="demo")return demoSession();
  return supabaseSession();
}
export async function requireSession(){const s=await getSession();if(!s)redirect("/login");return s;}
export async function logout(){if(env.authMode==="supabase"){const sb=await createSupabaseServerClient();await sb.auth.signOut();}}
export const canEdit=(role:string)=>["owner","admin","engineer","editor"].includes(role);
