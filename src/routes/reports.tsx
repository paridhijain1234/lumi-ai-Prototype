import { createFileRoute } from "@tanstack/react-router";
import { LumiApp } from "./index";

export const Route = createFileRoute("/reports")({
  head: () => ({ meta: [
    { title: "Insights & Reports · Lumi AI" },
    { name: "description", content: "Explore retail trends and export Lumi demo reports." },
    { property: "og:title", content: "Insights & Reports · Lumi AI" },
    { property: "og:description", content: "Explore retail trends and export Lumi demo reports." },
  ] }),
  component: LumiApp,
});