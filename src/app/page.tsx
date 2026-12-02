import { AutoserviceHome } from "@/components/AutoserviceHome";
import {
  DEFAULT_SERVICES,
  DEFAULT_SITE_CONTENT,
} from "@/data/default-content";

export default function HomePage() {
  return (
    <AutoserviceHome
      content={DEFAULT_SITE_CONTENT}
      services={DEFAULT_SERVICES}
    />
  );
}
