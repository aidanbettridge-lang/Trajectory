import {AppShell} from "@/components/layout/AppShell";import {ProjectClient} from "@/components/trajectory/ProjectClient";import {requireProject} from "@/lib/auth/access";import {prisma} from "@/lib/db/prisma";import {notFound} from "next/navigation";
// Authenticated tenant data is resolved only for a live request.
export const dynamic = "force-dynamic";
export default async function ProjectPage({params}:{params:Promise<{projectId:string}>}){const {projectId}=await params,{project}=await requireProject(projectId),data=await prisma.project.findUnique({where:{id:project.id},include:{plans:{include:{well:true,wellbore:true},orderBy:{updatedAt:"desc"}}}});if(!data)notFound();return <AppShell><ProjectClient project={JSON.parse(JSON.stringify(data))}/></AppShell>}
