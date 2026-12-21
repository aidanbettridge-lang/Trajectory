import {AppShell} from "@/components/layout/AppShell";import {DashboardClient} from "@/components/trajectory/DashboardClient";import {requireOrg} from "@/lib/auth/access";import {prisma} from "@/lib/db/prisma";
// Authenticated tenant data is resolved only for a live request.
export const dynamic = "force-dynamic";
export default async function Dashboard(){const s=await requireOrg(),rows=await prisma.project.findMany({where:{orgId:s.orgId},include:{_count:{select:{wells:true,plans:true}}},orderBy:{updatedAt:"desc"}});return <AppShell><DashboardClient projects={rows.map(p=>({id:p.id,name:p.name,fieldName:p.fieldName,crsName:p.crsName,crsEpsg:p.crsEpsg,updatedAt:p.updatedAt.toISOString(),wellCount:p._count.wells,planCount:p._count.plans}))}/></AppShell>}
