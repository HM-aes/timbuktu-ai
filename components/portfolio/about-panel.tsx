import { CONTACT_EMAIL, FOUNDER } from "@/lib/site";

export const ABOUT_BIO =
  "Hassan Mohamed designs and builds private AI systems from Porto. The work is RAG for compliance and legal teams, plus OSINT tools when the picture has to come from public data.";

export const ABOUT_FOCUS = ["AI engineering", "LLM security", "RAG"];

export const ABOUT_AVAILABILITY = "Open to AI engineer roles in Porto / remote.";

export function aboutLinks(): { label: string; href: string }[] {
  return [
    { label: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` },
    FOUNDER.linkedin ? { label: "LinkedIn", href: FOUNDER.linkedin } : null,
    FOUNDER.github ? { label: "GitHub", href: FOUNDER.github } : null,
  ].filter((link): link is { label: string; href: string } => link !== null);
}

export function AboutPanel() {
  const links = aboutLinks();

  return (
    <div className="flex h-full flex-col gap-8 p-5">
      <div>
        <p className="text-sm leading-6 text-foreground">{ABOUT_BIO}</p>
      </div>

      <div>
        <p className="text-xs font-medium tracking-wide text-muted-foreground">Current focus</p>
        <ul className="mt-3 space-y-2 text-sm text-foreground">
          {ABOUT_FOCUS.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>

      <div>
        <p className="text-xs font-medium tracking-wide text-muted-foreground">Contact</p>
        <ul className="mt-3 space-y-2 text-sm">
          {links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="text-foreground underline-offset-4 hover:text-[var(--signal)] hover:underline"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-auto text-sm leading-6 text-muted-foreground">
        {ABOUT_AVAILABILITY}
      </p>
    </div>
  );
}
