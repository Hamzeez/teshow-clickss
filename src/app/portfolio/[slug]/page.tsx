import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProjectBySlug, listProjects, listVideos } from "@/lib/db";
import { ProjectDetailClient } from "@/components/ProjectDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug, true);
  if (!project) return { title: "Project Not Found" };

  const rawTitle = project.seo_title || project.title;
  return {
    title: rawTitle.includes("|") ? { absolute: rawTitle } : rawTitle,
    description: project.seo_description || project.description,
    alternates: { canonical: `/portfolio/${project.slug}` },
    openGraph: {
      title: project.seo_title || project.title,
      description: project.seo_description || project.description,
      images: project.cover_image_url ? [{ url: project.cover_image_url }] : [],
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug, true);
  if (!project) notFound();

  const allPublished = listProjects({ onlyPublished: true });
  const related = allPublished
    .filter((p) => p.id !== project.id)
    .slice(0, 3);
  const projectVideos = listVideos(true).filter(
    (v) => v.project_id === project.id
  );

  return (
    <ProjectDetailClient
      project={project}
      relatedProjects={related}
      projectVideos={projectVideos}
    />
  );
}
