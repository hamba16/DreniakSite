import { notFound } from "next/navigation";
import { ArticleStructuredData, BreadcrumbStructuredData } from "@/components/seo";
import { Decoded02Article } from "@/components/decoded-02-article";
import { decoded02 } from "@/content/decoded-02";
import { siteUrl } from "@/lib/site";
import type { Metadata } from "next";

export function generateStaticParams() {
  return [{ division: "asset-management" }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ division: string }>;
}): Promise<Metadata> {
  const { division } = await params;
  if (division !== "asset-management") return {};

  const url = `${siteUrl}${decoded02.path}`;
  return {
    title: decoded02.title,
    description: decoded02.description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: decoded02.title,
      description: decoded02.description,
      url,
      siteName: "Dreniak",
      publishedTime: decoded02.published,
      authors: ["Dreniak Limited"],
      images: [
        {
          url: decoded02.socialImage,
          width: 1200,
          height: 630,
          alt: decoded02.imageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: decoded02.title,
      description: decoded02.description,
      images: [{ url: decoded02.socialImage, alt: decoded02.imageAlt }],
    },
    ...(process.env.VERCEL_ENV === "preview"
      ? { robots: { index: false, follow: false } }
      : {}),
  };
}

export default async function Insight({
  params,
}: {
  params: Promise<{ division: string }>;
}) {
  const { division } = await params;
  if (division !== "asset-management") notFound();

  return (
    <>
      <BreadcrumbStructuredData division="asset-management" label="Insights" />
      <ArticleStructuredData
        headline={decoded02.title}
        description={decoded02.description}
        url={`${siteUrl}${decoded02.path}`}
        datePublished={decoded02.published}
        author="Dreniak Limited"
        authorType="Organization"
        image={`${siteUrl}${decoded02.socialImage}`}
      />
      <Decoded02Article />
    </>
  );
}
