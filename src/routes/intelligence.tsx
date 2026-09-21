import { createFileRoute } from "@tanstack/react-router";
import { LumiApp } from "./index";

export const Route = createFileRoute("/intelligence")({
  head: () => ({ meta: [
    { title: "Live Intelligence · Lumi AI" },
    { name: "description", content: "Review and act on simulated retail intelligence events." },
    { property: "og:title", content: "Live Intelligence · Lumi AI" },
    { property: "og:description", content: "Review and act on simulated retail intelligence events." },
  ] }),
  component: LumiApp,
});