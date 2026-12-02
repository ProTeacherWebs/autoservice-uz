import { Suspense } from "react";
import { connection } from "next/server";
import { AutoserviceHome } from "@/components/AutoserviceHome";
import {
  DEFAULT_SERVICES,
  DEFAULT_SITE_CONTENT,
} from "@/data/default-content";
import { getActiveServices, getSiteContent } from "@/db/queries";

async function HomeDataView() {
  await connection();
  const [content, services] = await Promise.all([
    getSiteContent(),
    getActiveServices(),
  ]);
  return <AutoserviceHome content={content} services={services} />;
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <AutoserviceHome
          content={DEFAULT_SITE_CONTENT}
          services={DEFAULT_SERVICES}
        />
      }
    >
      <HomeDataView />
    </Suspense>
  );
}
