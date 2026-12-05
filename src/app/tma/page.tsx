import { Suspense } from "react";
import { connection } from "next/server";
import { TmaApp } from "@/components/tma/TmaApp";
import {
  DEFAULT_SERVICES,
  DEFAULT_SITE_CONTENT,
} from "@/data/default-content";
import { getActiveServices, getSiteContent } from "@/db/queries";

async function TmaDataView() {
  await connection();
  const [content, services] = await Promise.all([
    getSiteContent(),
    getActiveServices(),
  ]);
  return <TmaApp content={content} services={services} />;
}

export default function TelegramMiniAppPage() {
  return (
    <Suspense
      fallback={
        <TmaApp content={DEFAULT_SITE_CONTENT} services={DEFAULT_SERVICES} />
      }
    >
      <TmaDataView />
    </Suspense>
  );
}
