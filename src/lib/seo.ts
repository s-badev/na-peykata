import { APP_NAME } from "@/data/texts";

export function pageHead(title: string, description: string) {
  const full = title === APP_NAME ? APP_NAME : `${title} · ${APP_NAME}`;
  return {
    meta: [
      { title: full },
      { name: "description", content: description },
      { property: "og:title", content: full },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  };
}
