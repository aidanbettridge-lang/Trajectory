import WebSocket from "ws";
import {cookies} from "next/headers";
import {createServerClient} from "@supabase/ssr";
import {env} from "@/lib/config/env";
export async function createSupabaseServerClient(){
  if(!env.supabase.url||!env.supabase.anonKey)throw new Error("Supabase auth is not configured.");
  const store=await cookies();
  return createServerClient(env.supabase.url,env.supabase.anonKey,{
    cookieOptions:{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax",path:"/"},
    realtime:{transport:WebSocket},
    cookies:{
      get:(name:string)=>store.get(name)?.value,
      set:(name:string,value:string,options:any)=>store.set({name,value,...options}),
      remove:(name:string,options:any)=>store.set({name,value:"",...options})
    }
  });
}
