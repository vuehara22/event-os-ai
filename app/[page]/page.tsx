import { notFound } from "next/navigation";
import { PublicPage } from "../public-site";
const titles: Record<string, string> = {
  platform: "Plataforma",
  solutions: "Soluciones",
  pricing: "Planes",
  integrations: "Integraciones",
  contact: "Contacto",
  catalog: "Catálogo",
};
export function generateStaticParams() {
  return Object.keys(titles).map((page) => ({ page }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ page: string }>;
}) {
  return { title: titles[(await params).page] };
}
export default async function Page({
  params,
}: {
  params: Promise<{ page: string }>;
}) {
  const { page } = await params;
  if (!Object.hasOwn(titles, page)) notFound();
  return <PublicPage page={page} />;
}
