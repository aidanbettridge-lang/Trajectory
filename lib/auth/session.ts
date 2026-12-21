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
  const {data:{user},error}=await sb.auth.getUser();
  if(error||!user?.email||!user.email_confirmed_at)return null;
  let appUser=await prisma.user.findUnique({where:{supabaseUserId:user.id}});
  if(!appUser){
    if(!env.signupEnabled)return null;
    // Never claim an existing application identity based on email alone.
    const legacy=await prisma.user.findUnique({where:{email:user.email.toLowerCase()}});
    if(legacy)throw new Error("Existing account requires administrator identity reconciliation.");
    const name=String(user.user_metadata?.full_name||user.user_metadata?.name||user.email).slice(0,200);
    try{appUser=await prisma.$transaction(async tx=>{
      const created=await tx.user.create({data:{email:user.email!.toLowerCase(),supabaseUserId:user.id,name}});
      const org=await tx.organisation.create({data:{name:name+" Workspace",slug:"workspace-"+user.id,entitlements:{create:{product:"trajectory",status:env.betaMode?"beta":"trial",startsAt:new Date(),endsAt:env.betaMode?null:new Date(Date.now()+14*86400000),source:env.betaMode?"beta":"signup"}}}});
      await tx.membership.create({data:{userId:created.id,orgId:org.id,role:"owner",status:"active"}});return created;
    });}catch(e){appUser=await prisma.user.findUnique({where:{supabaseUserId:user.id}});if(!appUser)throw e;}
  }
  // Revoked users do not get a new workspace automatically.
  const membership=await prisma.membership.findFirst({where:{userId:appUser.id,status:"active"},include:{org:true},orderBy:{createdAt:"asc"}});
  if(!membership||!["owner","admin","engineer","editor","viewer"].includes(membership.role))return null;
  return{userId:appUser.id,email:appUser.email,name:appUser.name,orgId:membership.orgId,orgName:membership.org.name,role:membership.role};
}

export async function getSession():Promise<AppSession|null>{
  if(env.authMode==="demo"){if(process.env.NODE_ENV==="production"||process.env.RENDER)throw new Error("Demo authentication is disabled on hosted services.");return demoSession();}
  if(env.authMode!=="supabase")throw new Error("Invalid AUTH_MODE.");
  return supabaseSession();
}
export async function requireSession(){const s=await getSession();if(!s)redirect("/login");return s;}
export async function logout(){if(env.authMode==="supabase"){const sb=await createSupabaseServerClient();await sb.auth.signOut();}}
export const canEdit=(role:string)=>["owner","admin","engineer","editor"].includes(role);
