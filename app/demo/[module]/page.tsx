import { notFound } from "next/navigation";
import { labels } from "../../../lib/content";
import { Workspace } from "../workspace";
export function generateStaticParams() {
  return Object.keys(labels).map((module) => ({ module }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ module: string }>;
}) {
  return { title: labels[(await params).module], robots: { index: false } };
}
export default async function Module({
  params,
}: {
  params: Promise<{ module: string }>;
}) {
  const { module } = await params;
  if (!Object.hasOwn(labels, module)) notFound();
  return <Workspace module={module} />;
}
