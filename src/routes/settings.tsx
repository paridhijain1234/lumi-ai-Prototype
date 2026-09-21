import { createFileRoute } from "@tanstack/react-router";
import { LumiApp } from "./index";

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [
    { title: "Settings & Privacy · Lumi AI" },
    { name: "description", content: "Configure Lumi store preferences and privacy controls." },
    { property: "og:title", content: "Settings & Privacy · Lumi AI" },
    { property: "og:description", content: "Configure Lumi store preferences and privacy controls." },
  ] }),
  component: LumiApp,
});