import { defineRouteMiddleware } from "@astrojs/starlight/route-data";
import { siteLocale } from "../../config";
import { previewHead } from "../previews/previews";
import { docsTopic } from "./topics";

/** Puts the link preview tags into every docs page's head, in place of Starlight's own Open Graph tags. */
export const onRequest = defineRouteMiddleware(({ locals, site, url }) => {
  const route = locals.starlightRoute;
  const locale = siteLocale(route.locale);
  const topic = docsTopic(url.pathname);
  const { title, description } = route.entry.data;
  const tags = previewHead(
    { kind: "docs", title, description, bot: topic?.bot },
    locale,
    new URL(url.pathname, site),
    description,
  );
  const starlight = route.head.filter(
    ({ attrs }) => !String(attrs?.["property"]).startsWith("og:") && attrs?.["name"] !== "twitter:card",
  );
  route.head = [...starlight, ...tags];
});
