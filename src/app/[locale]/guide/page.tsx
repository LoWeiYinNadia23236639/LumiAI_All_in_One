"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BadgeDollarSign,
  Camera,
  CheckCircle2,
  FileSignature,
  Handshake,
  MessagesSquare,
  PackageCheck,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Wand2,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

interface ModelCard {
  name: string;
  desc: string;
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-3">
      {items.map((item, i) => (
        <li key={i} className="flex items-start gap-3 text-ink-soft leading-relaxed">
          <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-primary" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function Section({
  kicker,
  title,
  children,
}: {
  kicker: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="border-t border-line py-12"
    >
      <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-accent">{kicker}</p>
      <h2 className="mb-6 text-3xl font-bold text-ink">{title}</h2>
      {children}
    </motion.section>
  );
}

export default function PlatformGuidePage() {
  const t = useTranslations("guide");

  return (
    <main className="min-h-screen bg-cream pt-28 pb-20">
      <div className="mx-auto max-w-4xl px-4">
        {/* Hero */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-12">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-accent">{t("kicker")}</p>
          <h1 className="mb-6 text-4xl font-bold leading-tight text-ink md:text-5xl">{t("title")}</h1>
          <p className="max-w-2xl text-lg leading-relaxed text-ink-soft">{t("subtitle")}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/ai-hub">
              <Button size="lg">
                <Wand2 className="mr-2 h-5 w-5" />
                {t("ctaTools")}
              </Button>
            </Link>
            <Link href="/signup">
              <Button size="lg" variant="outline">
                {t("ctaSignup")}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </motion.div>

        {/* What is LumiAI */}
        <Section kicker="01" title={t("introTitle")}>
          <p className="mb-6 leading-relaxed text-ink-soft">{t("introBody")}</p>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { icon: Wand2, text: t("pillarAI") },
              { icon: ShoppingBag, text: t("pillarMarketplace") },
              { icon: BadgeDollarSign, text: t("pillarPricing") },
              { icon: Camera, text: t("pillarGear") },
            ].map((p, i) => (
              <div key={i} className="flex items-center gap-3 rounded-xl border border-line bg-paper p-4">
                <p.icon className="h-5 w-5 shrink-0 text-primary" />
                <span className="text-sm font-medium text-ink">{p.text}</span>
              </div>
            ))}
          </div>
        </Section>

        {/* For creators */}
        <Section kicker="02" title={t("creatorsTitle")}>
          <BulletList items={t.raw("creatorsItems") as string[]} />
        </Section>

        {/* For brands */}
        <Section kicker="03" title={t("brandsTitle")}>
          <BulletList items={t.raw("brandsItems") as string[]} />
        </Section>

        {/* AI Hub */}
        <Section kicker="04" title={t("aiTitle")}>
          <div className="space-y-6">
            <div className="rounded-xl border border-line bg-paper p-6">
              <h3 className="mb-4 flex items-center gap-2 text-xl font-bold text-ink">
                <Camera className="h-5 w-5 text-primary" />
                {t("storyboardTitle")}
              </h3>
              <BulletList items={t.raw("storyboardItems") as string[]} />
            </div>
            <div className="rounded-xl border border-line bg-paper p-6">
              <h3 className="mb-4 flex items-center gap-2 text-xl font-bold text-ink">
                <Sparkles className="h-5 w-5 text-primary" />
                {t("captionTitle")}
              </h3>
              <BulletList items={t.raw("captionItems") as string[]} />
            </div>
            <div className="rounded-xl border border-line bg-paper p-6">
              <h3 className="mb-4 flex items-center gap-2 text-xl font-bold text-ink">
                <BadgeDollarSign className="h-5 w-5 text-primary" />
                {t("advisorTitle")}
              </h3>
              <BulletList items={t.raw("advisorItems") as string[]} />
            </div>
          </div>
        </Section>

        {/* Four collaboration models */}
        <Section kicker="05" title={t("modelsTitle")}>
          <div className="grid gap-4 sm:grid-cols-2">
            {(t.raw("models") as ModelCard[]).map((m, i) => (
              <div key={i} className="rounded-xl border border-line bg-paper p-5">
                <h3 className="mb-2 flex items-center gap-2 font-bold text-primary">
                  <Handshake className="h-4 w-4" />
                  {m.name}
                </h3>
                <p className="text-sm leading-relaxed text-ink-soft">{m.desc}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 flex items-start gap-2 rounded-xl bg-primary-soft p-4 text-sm text-ink-soft">
            <MessagesSquare className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            {t("modelsNote")}
          </p>
        </Section>

        {/* Fair pricing */}
        <Section kicker="06" title={t("pricingTitle")}>
          <BulletList items={t.raw("pricingItems") as string[]} />
        </Section>

        {/* Gear rental */}
        <Section kicker="07" title={t("gearTitle")}>
          <BulletList items={t.raw("gearItems") as string[]} />
        </Section>

        {/* Trust & safety */}
        <Section kicker="08" title={t("trustTitle")}>
          <div className="mb-6 grid gap-4 sm:grid-cols-2">
            {[
              { icon: FileSignature, text: t("trustContracts") },
              { icon: PackageCheck, text: t("trustSubmissions") },
              { icon: ShieldCheck, text: t("trustPayments") },
              { icon: Star, text: t("trustReviews") },
            ].map((x, i) => (
              <div key={i} className="flex items-start gap-3 rounded-xl border border-line bg-paper p-4">
                <x.icon className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <span className="text-sm leading-relaxed text-ink-soft">{x.text}</span>
              </div>
            ))}
          </div>
          <p className="text-sm leading-relaxed text-ink-soft">{t("trustNote")}</p>
        </Section>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-12 rounded-xl bg-primary p-8 text-center text-cream md:p-12"
        >
          <h2 className="mb-4 text-3xl font-bold">{t("ctaTitle")}</h2>
          <p className="mx-auto mb-8 max-w-xl text-cream/80">{t("ctaSubtitle")}</p>
          <Link href="/signup">
            <Button size="lg" className="bg-cream text-primary hover:bg-cream/90">
              {t("ctaSignup")}
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
        </motion.div>
      </div>
    </main>
  );
}
