import { createFileRoute } from "@tanstack/react-router";
import { LumiApp } from "./index";

export const Route = createFileRoute("/inventory")({
  head: () => ({ meta: [
    { title: "Inventory & Demand · Lumi AI" },
    { name: "description", content: "Monitor store inventory health and transparent demo forecasts." },
    { property: "og:title", content: "Inventory & Demand · Lumi AI" },
    { property: "og:description", content: "Monitor store inventory health and transparent demo forecasts." },
  ] }),
  component: LumiApp,
});