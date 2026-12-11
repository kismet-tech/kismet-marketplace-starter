"use client";
import { createContext, useContext, type ComponentProps } from "react";
import { AgentMarks } from "@kismet-tech/sdk/react";
import type { AgentEntryRow } from "@kismet-tech/sdk/react";

export type PlanningEntry = Pick<NonNullable<ComponentProps<typeof AgentEntryRow>["entry"]>, "slug" | "name" | "briefs">;
export const PlanningContext = createContext<PlanningEntry | null>(null);

export function PlanWith({homeName}: {homeName?: string}) {
  const entry = useContext(PlanningContext);
  if (!entry) return null;
  return <AgentMarks className="market-plan-with" kind={homeName ? "property" : "collection"}
    collectionSlug={entry.slug} collectionName={entry.name} briefs={entry.briefs} homeName={homeName} />;
}
