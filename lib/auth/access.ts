import {prisma} from "@/lib/db/prisma";
import {requireSession,canEdit} from "@/lib/auth/session";
export class AccessDeniedError extends Error{status=403;}
export async function requireOrg(){const s=await requireSession();const entitlement=await prisma.productEntitlement.findUnique({where:{orgId_product:{orgId:s.orgId,product:"trajectory"}}});if(!entitlement||["expired","suspended"].includes(entitlement.status))throw new AccessDeniedError("Trajectory access is not active for this organisation.");return s;}
export async function requireEditor(){const s=await requireOrg();if(!canEdit(s.role))throw new AccessDeniedError("Edit access required.");return s;}
export async function requireProject(projectId:string,write=false){const s=write?await requireEditor():await requireOrg();const project=await prisma.project.findFirst({where:{id:projectId,orgId:s.orgId}});if(!project)throw new AccessDeniedError("Project not found.");return{session:s,project};}
export async function requirePlan(planId:string,write=false){const s=write?await requireEditor():await requireOrg();const plan=await prisma.trajectoryPlan.findFirst({where:{id:planId,orgId:s.orgId}});if(!plan)throw new AccessDeniedError("Trajectory plan not found.");return{session:s,plan};}
