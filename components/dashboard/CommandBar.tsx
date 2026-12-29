"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, LayoutGrid, Radar, Search, Wrench } from "lucide-react";
import { HoverBorderGradient } from "@/components/ui/hover-border-gradient";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";
import { SKILLS, type SkillId } from "@/lib/skills";
import type { DashboardView } from "@/components/dashboard/HeaderBar";

const TOOLS: { name: string; href: string }[] = [
  { name: "Pydantic AI", href: "https://ai.pydantic.dev" },
  { name: "GitHub AI hack tools", href: "https://github.com/HM-aes?tab=repositories" },
];

export default function CommandBar({
  onOpenSkill,
  onSelectView,
}: {
  onOpenSkill: (id: SkillId) => void;
  onSelectView: (view: DashboardView) => void;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const run = (fn: () => void) => {
    setOpen(false);
    fn();
  };

  return (
    <>
      <HoverBorderGradient
        as="button"
        type="button"
        onClick={() => setOpen(true)}
        highlightColor="var(--accent-cyan)"
        duration={1.5}
        containerClassName="!w-full !rounded-full"
        className="flex !w-full items-center gap-3 !rounded-full bg-[var(--bg-surface)] px-5 py-3 text-left"
        aria-label="Open command bar"
      >
        <Search className="size-4 shrink-0 text-[var(--text-muted)]" />
        <span className="flex-1 text-[13px] text-[var(--text-muted)]">
          Ask Nia AI or filter intel…{" "}
          <span className="font-mono text-[12px] text-[var(--text-secondary)]">[⌘K]</span>
        </span>
        <span className="hidden shrink-0 items-center gap-1.5 rounded-full border border-[var(--accent-cyan)]/40 bg-[var(--accent-cyan)]/[0.08] px-2.5 py-1 font-mono text-[10px] tracking-[0.1em] text-[var(--accent-cyan)] uppercase sm:inline-flex">
          AI Co-Pilot Active
        </span>
      </HoverBorderGradient>

      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Command bar"
        description="Filter skills, jump to tools, or switch views."
        className="border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
      >
        <CommandInput placeholder="Ask Nia AI or filter intel…" />
        <CommandList>
          <CommandEmpty>No results.</CommandEmpty>

          <CommandGroup heading="Views">
            <CommandItem onSelect={() => run(() => onSelectView("nia"))}>
              <Radar />
              <span>Nia AI radar</span>
            </CommandItem>
            <CommandItem onSelect={() => run(() => onSelectView("projects"))}>
              <LayoutGrid />
              <span>My Projects</span>
              <CommandShortcut>view</CommandShortcut>
            </CommandItem>
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Skills">
            {SKILLS.map((skill) => (
              <CommandItem
                key={skill.id}
                value={`${skill.name} ${skill.description}`}
                onSelect={() => run(() => onOpenSkill(skill.id))}
              >
                <span>{skill.name}</span>
                <CommandShortcut>cached</CommandShortcut>
              </CommandItem>
            ))}
          </CommandGroup>

          <CommandSeparator />

          <CommandGroup heading="Tools">
            {TOOLS.map((tool) => (
              <CommandItem
                key={tool.name}
                value={tool.name}
                onSelect={() =>
                  run(() => window.open(tool.href, "_blank", "noopener,noreferrer"))
                }
              >
                <Wrench />
                <span>{tool.name}</span>
                <ArrowUpRight className="ml-auto size-4" />
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
}
