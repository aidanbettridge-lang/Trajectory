const bool=(v:string|undefined,f=false)=>v==null?f:["1","true","yes","on"].includes(v.toLowerCase());
export const env={
  authMode:(process.env.AUTH_MODE||"supabase") as "demo"|"supabase",
  betaMode:bool(process.env.TRAJECTORY_BETA_MODE,true),
  signupEnabled:bool(process.env.TRAJECTORY_ENABLE_SIGNUP,false),
  appUrl:process.env.NEXT_PUBLIC_APP_URL||"http://localhost:3000",
  databaseUrl:process.env.DATABASE_URL||"",
  supabase:{
    url:process.env.SUPABASE_URL||process.env.NEXT_PUBLIC_SUPABASE_URL||"",
    anonKey:process.env.SUPABASE_ANON_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY||"",
    serviceRoleKey:process.env.SUPABASE_SERVICE_ROLE_KEY||"",
  },
  demo:{
    email:process.env.DEMO_USER_EMAIL||"engineer@example.com",
    name:process.env.DEMO_USER_NAME||"Demo Engineer",
    organisation:process.env.DEMO_ORGANISATION_NAME||"EngiWell Demo",
  },
  welllens:{url:process.env.WELLLENS_API_URL||"",secret:process.env.WELLLENS_INTEGRATION_SECRET||""},
  uncertainty:{url:process.env.UNCERTAINTY_SERVICE_URL||"",token:process.env.UNCERTAINTY_SERVICE_TOKEN||""}
};
