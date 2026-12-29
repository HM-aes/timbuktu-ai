"use client";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { SKILLS, type SkillId } from "@/lib/skills";
import { CACHED_FEED } from "@/lib/dashboard";

export default function SkillFeedDrawer({
  skillId,
  onOpenChange,
}: {
  skillId: SkillId | null;
  onOpenChange: (open: boolean) => void;
}) {
  const skill = skillId ? SKILLS.find((s) => s.id === skillId) ?? null : null;
  const items = skillId ? CACHED_FEED[skillId] ?? [] : [];

  return (
    <Sheet open={skillId != null} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] sm:max-w-md"
      >
        <SheetHeader className="gap-2 border-b border-[var(--border-subtle)]">
          <SheetTitle className="flex items-center gap-2 font-mono text-xs tracking-[0.14em] text-[var(--text-primary)] uppercase">
            <span className="size-1.5 rounded-full bg-[var(--accent-emerald)] shadow-[0_0_8px_var(--accent-emerald)]" />
            {skill?.name ?? "Skill feed"}
          </SheetTitle>
          <SheetDescription className="font-mono text-[11px] text-[var(--text-muted)]">
            {skill?.sourceLabel ?? ""}
          </SheetDescription>
          {/* Cached feed · No LLM call status strip (PRD §5.2) */}
          <div className="mt-1 flex items-center gap-2 font-mono text-[10px] tracking-[0.14em] text-[var(--text-muted)] uppercase">
            <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-2 py-0.5 text-[var(--accent-emerald)]">
              Cached feed
            </span>
            <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-2 py-0.5">
              No LLM call
            </span>
          </div>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-4 pb-4">
          <ul className="flex flex-col gap-2">
            {items.map((item, i) => (
              <li
                key={`${item.title}-${i}`}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] p-3 transition-colors hover:border-[var(--border-active)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-[13px] font-medium leading-snug text-[var(--text-primary)]">
                    {item.title}
                  </p>
                  {item.tag && (
                    <span className="shrink-0 rounded-md border border-[var(--border-subtle)] px-1.5 py-0.5 font-mono text-[9px] tracking-[0.1em] text-[var(--text-secondary)] uppercase">
                      {item.tag}
                    </span>
                  )}
                </div>
                <p className="mt-1 font-mono text-[10.5px] text-[var(--text-muted)]">
                  {item.meta}
                </p>
              </li>
            ))}
            {items.length === 0 && (
              <li className="rounded-xl border border-dashed border-[var(--border-subtle)] p-4 text-center text-[12px] text-[var(--text-muted)]">
                No cached items for this feed yet.
              </li>
            )}
          </ul>
        </div>
      </SheetContent>
    </Sheet>
  );
}
