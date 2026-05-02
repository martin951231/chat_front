import Link from "next/link";

import { siteConfig } from "@/shared/config/site";
import { Button } from "@/shared/ui/button";
import { Container } from "@/shared/ui/container";

const engineeringChecklist = [
  "TypeScript strict mode with path aliases",
  "App Router architecture with clear module boundaries",
  "ESLint + Prettier unified standards",
  "Husky + lint-staged + commitlint quality gates",
  "Environment variable convention and team-ready docs",
];

export function ChatLanding() {
  return (
    <Container as="main" className="grid min-h-screen place-content-center gap-8 py-12">
      <section className="space-y-6">
        <p className="inline-flex rounded-full border border-slate-200/80 bg-white/80 px-3 py-1 text-sm text-[var(--muted-foreground)] shadow-sm backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/70">
          {siteConfig.companyStandard}
        </p>

        <div className="space-y-3">
          <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            {siteConfig.name}
          </h1>
          <p className="max-w-2xl text-base leading-7 text-[var(--muted-foreground)] sm:text-lg">
            Ready-to-scale Next.js project template for enterprise teams.
          </p>
        </div>

        <div className="flex flex-wrap gap-4">
          <Button asChild variant="outline" size="lg" className="shadow-sm">
            <Link href="https://nextjs.org/docs" target="_blank" rel="noreferrer">
              Read Next.js docs
            </Link>
          </Button>
          <Button asChild size="lg" className="shadow-sm">
            <Link href="https://react.dev/" target="_blank" rel="noreferrer">
              React best practices
            </Link>
          </Button>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200/80 bg-white/90 p-6 shadow-xl shadow-slate-950/5 backdrop-blur dark:border-slate-800 dark:bg-slate-950/70 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-[var(--muted-foreground)]">
              shadcn/ui Ready
            </p>
            <h2 className="text-2xl font-semibold tracking-tight">Engineering baseline</h2>
            <p className="max-w-2xl text-sm leading-6 text-[var(--muted-foreground)]">
              Tailwind CSS and shadcn/ui are now wired into the app, so new screens can use both
              utility classes and shared UI primitives without extra setup.
            </p>
          </div>

          <Button type="button" size="lg" className="rounded-full">
            Try shadcn/ui
          </Button>
        </div>

        <ul className="mt-6 grid gap-3 text-sm text-[var(--muted-foreground)] sm:grid-cols-2">
          {engineeringChecklist.map((item) => (
            <li
              key={item}
              className="rounded-2xl border border-slate-200/80 bg-slate-50 px-4 py-3 leading-6 dark:border-slate-800 dark:bg-slate-900/70"
            >
              {item}
            </li>
          ))}
        </ul>

        <div className="mt-6">
          <Button type="button" variant="secondary">
            Preview Button
          </Button>
        </div>
      </section>
    </Container>
  );
}
