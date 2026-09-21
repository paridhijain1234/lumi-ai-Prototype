import { createFileRoute } from "@tanstack/react-router";
import { LumiApp } from "./index";

export const Route = createFileRoute("/devices")({
  head: () => ({ meta: [
    { title: "Devices & Staff · Lumi AI" },
    { name: "description", content: "Manage simulated Lumi wearable devices and store staff assignments." },
    { property: "og:title", content: "Devices & Staff · Lumi AI" },
    { property: "og:description", content: "Manage simulated Lumi wearable devices and store staff assignments." },
  ] }),
  component: LumiApp,
});