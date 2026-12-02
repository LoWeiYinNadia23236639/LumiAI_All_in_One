"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { MarqueeBanner } from "@/components/marquee-banner";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { getSupabaseClient } from "@/lib/supabase/client";
import { 
  Sparkles, 
  Wand2, 
  ShoppingBag, 
  Camera, 
  ArrowRight, 
  TrendingUp, 
  Shield, 
  Zap,
  Users,
  Brain,
  Handshake,
  CheckCircle,
  MessageSquare,
  Calendar,
  FileCheck,
  Star,
  type LucideIcon
} from "lucide-react";

// Animation variants
const containerVariants = { 
  hidden: { opacity: 0 }, 
  visible: { 
    opacity: 1, 
    transition: { staggerChildren: 0.15 } 
  } 
};
const itemVariants = { 
  hidden: { opacity: 0, y: 30 }, 
  visible: { opacity: 1, y: 0 } 
};

const heroFeatures = [
  { 
    icon: Brain, 
    labelKey: "aiPowered", 
  },
  {
    icon: TrendingUp,
    labelKey: "fairPricing",
  },
  {
    icon: FileCheck,
    labelKey: "contractsEscrow",
  },
  { 
    icon: Camera, 
    labelKey: "rentGear", 
  },
  {
    icon: Star,
    labelKey: "ratings",
  },
];

// 首頁圖片預留位：將圖片放入 public/images/home/（建議 1200×675），然後喺下面填返路徑。
// 例：creators: "/images/home/for-creators.png"。保持 null 會顯示預留位，加咗圖會自動換上。
// hero = Hero 大圖；creators / brands = 「邊個適合用」兩張大卡；workflow = 功能區塊下面嘅流程橫圖；
// 其餘四個 = 平台功能區塊。
const HOME_IMAGES: Record<string, string | null> = {
  hero: "/images/home/hero.jpeg",
  creators: "/images/home/for-creators.jpeg",
  brands: "/images/home/for-brands.jpeg",
  workflow: "/images/home/workflow.jpeg",
  aiHub: "/images/home/ai-hub.jpeg",
  marketplace: "/images/home/marketplace.jpeg",
  pricing: "/images/home/pricing.jpeg",
  gear: "/images/home/gear.jpeg",
};

function FeatureImage({ src, alt, icon: Icon }: { src: string | null; alt: string; icon: LucideIcon }) {
  const t = useTranslations("home");
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className="aspect-video flex flex-col items-center justify-center gap-3 bg-primary-soft border-b border-dashed border-primary/30">
        <Icon className="w-10 h-10 text-primary/50" />
        <span className="text-xs font-medium text-primary/60 uppercase tracking-widest">{t("imageComing")}</span>
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} onError={() => setFailed(true)} className="aspect-video w-full object-cover border-b border-line" />
  );
}

function SectionDivider() {
  return (
    <div aria-hidden className="flex items-center justify-center gap-4 py-1">
      <span className="h-px w-16 bg-line" />
      <span className="text-sm text-accent">✦</span>
      <span className="h-px w-16 bg-line" />
    </div>
  );
}

export default function HomePage() {
  const t = useTranslations("home");
  const [waitlistEmail, setWaitlistEmail] = useState("");
  const [waitlistState, setWaitlistState] = useState<"idle" | "loading" | "success" | "duplicate" | "error">("idle");

  const handleWaitlistSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setWaitlistState("loading");
    const { error } = await getSupabaseClient().from("waitlist").insert({ email: waitlistEmail.trim() });
    if (!error) {
      setWaitlistState("success");
    } else if (error.code === "23505") {
      setWaitlistState("duplicate");
    } else {
      setWaitlistState("error");
    }
  };

  const pillars = [
    {
      id: "aiHub",
      icon: Wand2,
      title: t("platform.aiHubTitle"),
      desc: t("platform.aiHubDesc"),
      bullets: t.raw("platform.aiHubBullets") as string[],
      href: "/ai-hub",
    },
    {
      id: "marketplace",
      icon: ShoppingBag,
      title: t("platform.marketplaceTitle"),
      desc: t("platform.marketplaceDesc"),
      bullets: t.raw("platform.marketplaceBullets") as string[],
      href: "/marketplace/campaigns",
    },
    {
      id: "pricing",
      icon: Shield,
      title: t("platform.pricingTitle"),
      desc: t("platform.pricingDesc"),
      bullets: t.raw("platform.pricingBullets") as string[],
      href: "/ai-hub/advisor",
    },
    {
      id: "gear",
      icon: Camera,
      title: t("platform.gearTitle"),
      desc: t("platform.gearDesc"),
      bullets: t.raw("platform.gearBullets") as string[],
      href: "/equipment",
    },
  ];
  return (
    <div className="min-h-screen overflow-hidden bg-cream">
      {/* Hero Section */}
      <section
        className="relative pt-32 pb-20 px-4 bg-cover bg-center bg-fixed"
        style={{ backgroundImage: "url(/images/hero-bg.jpg)" }}
      >
        {/* Scrim — brand-green gradient so text stays readable over the dark image */}
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to bottom, rgba(27,67,50,0.55) 0%, rgba(27,67,50,0.35) 45%, rgba(27,67,50,0.75) 100%)",
          }}
        />
        <div className="max-w-6xl mx-auto text-center relative z-10">
          <motion.div variants={containerVariants} initial="hidden" animate="visible">
            {/* Kicker */}
            <motion.div variants={itemVariants} className="mb-8 flex items-center justify-center gap-3 flex-wrap">
              <span className="oval-label oval-label-cream">
                <Sparkles className="w-3.5 h-3.5" />
                {t("badge")}
              </span>
              <span className="tag-dashed tag-dashed-cream uppercase">{t("new")}</span>
            </motion.div>
            
            {/* Main Headline */}
            <motion.h1 variants={itemVariants} className="font-serif text-5xl md:text-7xl leading-[1.05] tracking-tight text-cream mb-6">
              {t("headlineCreate")}{" "}
              {t("headlineConnect")}{" "}
              {t("headlineEarn")}
            </motion.h1>
            
            <motion.p variants={itemVariants} className="font-quote text-2xl md:text-3xl text-cream/80 mb-10 max-w-3xl mx-auto leading-relaxed">
              {t("subheadline")}
            </motion.p>

            {/* Quick Feature Icons */}
            <motion.div variants={itemVariants} className="flex flex-wrap justify-center gap-4 mb-10">
              {heroFeatures.map((feature, i) => (
                <div key={i} className="flex items-center gap-2 px-4 py-2 rounded-full border border-cream/30 text-cream/80 bg-cream/5 backdrop-blur-sm">
                  <div className="w-8 h-8 rounded-lg bg-cream/15 flex items-center justify-center">
                    <feature.icon className="w-4 h-4 text-cream" />
                  </div>
                  <span className="text-sm font-semibold">{t(feature.labelKey as any)}</span>
                </div>
              ))}
            </motion.div>
            
            {/* CTA Buttons */}
            <motion.div variants={itemVariants} className="flex flex-wrap justify-center gap-4">
              <Link href="/ai-hub">
                <Button size="lg" className="px-8 py-6 text-lg bg-cream text-primary hover:bg-white">
                  <Wand2 className="w-5 h-5 mr-2" />
                  {t("tryAiTools")}
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <Link href="/marketplace/campaigns">
                <Button size="lg" variant="outline" className="px-8 py-6 text-lg border-cream text-cream hover:bg-cream/10 hover:text-cream">
                  <ShoppingBag className="w-5 h-5 mr-2" />
                  {t("findBrandDeals")}
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <Link href="/equipment">
                <Button size="lg" variant="outline" className="px-8 py-6 text-lg border-cream text-cream hover:bg-cream/10 hover:text-cream">
                  <Camera className="w-5 h-5 mr-2" />
                  {t("rentGear")}
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>

            </motion.div>

            {/* Hero 主視覺預留位 */}
            <motion.div variants={itemVariants} className="mt-14 max-w-5xl mx-auto rounded-xl overflow-hidden border border-cream/30 shadow-2xl">
              <FeatureImage src={HOME_IMAGES.hero} alt={t("badge")} icon={Sparkles} />
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Marquee band */}
      <MarqueeBanner items={t.raw("marqueeItems") as string[]} />

      {/* Who LumiAI is for — nano creators & SMEs / brands */}
      <section className="relative py-20 px-4 bg-cream overflow-hidden">
        <div className="max-w-7xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-16 text-center"
          >
            <p className="uppercase tracking-widest text-xs font-semibold text-accent mb-4">{t("whoKicker")}</p>
            <h2 className="text-4xl md:text-5xl font-bold mb-4">{t("whoTitle")}</h2>
            <p className="text-xl text-ink-soft max-w-3xl mx-auto">{t("whoSubtitle")}</p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-10">
            {[
              {
                imageKey: "creators",
                imageIcon: Wand2,
                tag: t("forCreatorsTag"),
                title: t("forCreatorsTitle"),
                items: t.raw("forCreatorsItems") as string[],
                cta: t("forCreatorsCta"),
                href: "/signup",
              },
              {
                imageKey: "brands",
                imageIcon: Handshake,
                tag: t("forBrandsTag"),
                title: t("forBrandsTitle"),
                items: t.raw("forBrandsItems") as string[],
                cta: t("forBrandsCta"),
                href: "/marketplace/talent",
              },
            ].map((card, i) => (
              <motion.div
                key={card.imageKey}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="rounded-xl border border-line bg-paper overflow-hidden flex flex-col"
              >
                <FeatureImage src={HOME_IMAGES[card.imageKey]} alt={card.tag} icon={card.imageIcon} />
                <div className="p-6 md:p-8 flex flex-col flex-1">
                  <p className="uppercase tracking-widest text-xs font-semibold text-accent mb-2">{card.tag}</p>
                  <h3 className="text-2xl md:text-3xl font-bold text-ink mb-5">{card.title}</h3>
                  <div className="space-y-3 mb-8">
                    {card.items.map((item, j) => (
                      <div key={j} className="flex items-start gap-2 text-ink-soft">
                        <CheckCircle className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-auto">
                    <Link href={card.href}>
                      <Button className="bg-primary text-cream hover:bg-primary/90">
                        {card.cta}
                        <ArrowRight className="w-5 h-5 ml-2" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* What is LumiAI — four pillars with screenshot slots */}
      <section className="relative py-20 px-4 bg-paper overflow-hidden">
        <span aria-hidden className="bg-outline-word top-[-0.22em]">CREATE</span>
        <div className="max-w-7xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-16 text-center"
          >
            <p className="uppercase tracking-widest text-xs font-semibold text-accent mb-4">LumiAI</p>
            <h2 className="text-4xl md:text-5xl font-bold mb-4">{t("platform.title")}</h2>
            <p className="text-xl text-ink-soft max-w-3xl mx-auto">{t("platform.subtitle")}</p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-10">
            {pillars.map((pillar, i) => (
              <motion.div
                key={pillar.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="rounded-xl border border-line bg-cream overflow-hidden"
              >
                <FeatureImage src={HOME_IMAGES[pillar.id]} alt={pillar.title} icon={pillar.icon} />
                <div className="p-6 md:p-8">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center text-cream shrink-0">
                      <pillar.icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-2xl font-bold text-ink">{pillar.title}</h3>
                  </div>
                  <p className="text-ink-soft mb-4 leading-relaxed">{pillar.desc}</p>
                  <div className="space-y-2 mb-5">
                    {pillar.bullets.map((b, j) => (
                      <div key={j} className="flex items-start gap-2 text-sm text-ink-soft">
                        <CheckCircle className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                        {b}
                      </div>
                    ))}
                  </div>
                  <Link href={pillar.href} className="group inline-flex items-center font-bold text-primary">
                    {t("platform.explore")}
                    <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <SectionDivider />

      {/* 成個 campaign 流程截圖預留位 */}
      <section className="py-16 px-4 bg-cream">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="rounded-xl overflow-hidden border border-line shadow-lg"
          >
            <FeatureImage src={HOME_IMAGES.workflow} alt={t("workflowCaption")} icon={TrendingUp} />
          </motion.div>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center text-ink-soft mt-5"
          >
            {t("workflowCaption")}
          </motion.p>
        </div>
      </section>

      {/* How It Works */}
      <section className="relative py-20 px-4 bg-primary overflow-hidden">
        <span aria-hidden className="bg-outline-word bg-outline-word-dark top-10">CONNECT</span>
        <div className="max-w-6xl mx-auto relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold mb-4 text-cream">{t("howItWorks")}</h2>
            <p className="text-xl text-cream/70">{t("howItWorksSubtitle")}</p>
          </motion.div>

          <div className="grid md:grid-cols-4 gap-8">
            {[
              { step: "01", title: t("step1Title"), desc: t("step1Desc"), icon: Users },
              { step: "02", title: t("step2Title"), desc: t("step2Desc"), icon: ArrowRight },
              { step: "03", title: t("step3Title"), desc: t("step3Desc"), icon: Handshake },
              { step: "04", title: t("step4Title"), desc: t("step4Desc"), icon: TrendingUp },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center group"
              >
                <div className="w-20 h-20 mx-auto mb-6 rounded-lg bg-cream/10 border border-cream/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <item.icon className="w-8 h-8 text-cream" />
                </div>
                <span className="text-5xl font-black text-cream/40 mb-2 block">{item.step}</span>
                <h3 className="text-xl font-bold mb-2 text-cream">{item.title}</h3>
                <p className="text-cream/70">{item.desc}</p>
              </motion.div>
            ))}
          </div>
          <div className="text-center mt-12">
            <Link href="/guide" className="group inline-flex items-center font-bold text-cream border-b border-cream/40 pb-1 hover:border-cream transition-colors">
              {t("guideCta")}
              <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </section>

      <SectionDivider />

      {/* Closed Beta / Waitlist Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="bg-primary rounded-xl p-8 md:p-12 text-center text-cream relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-20" />
            <div className="relative z-10">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">{t("closedBeta")}</h2>
              <p className="text-cream/80 mb-8 max-w-2xl mx-auto">
                {t("closedBetaDesc")}
              </p>
              {waitlistState === "success" ? (
                <p className="text-green-400 font-medium">{t("waitlistSuccess")}</p>
              ) : (
                <form
                  onSubmit={handleWaitlistSubmit}
                  className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
                >
                  <input
                    type="email"
                    required
                    disabled={waitlistState === "loading"}
                    placeholder={t("waitlistPlaceholder")}
                    className="flex-1 px-4 py-3 rounded-lg bg-cream/10 border border-cream/20 text-cream placeholder:text-cream/50 focus:outline-none focus:ring-2 focus:ring-cream disabled:opacity-50"
                    value={waitlistEmail}
                    onChange={(e) => setWaitlistEmail(e.target.value)}
                  />
                  <Button
                    type="submit"
                    disabled={waitlistState === "loading"}
                    className="bg-cream text-primary hover:bg-cream/90 px-6"
                  >
                    {waitlistState === "loading" ? "…" : t("waitlistButton")}
                  </Button>
                </form>
              )}
              {(waitlistState === "duplicate" || waitlistState === "error") && (
                <p className={`mt-4 text-sm font-medium ${waitlistState === "duplicate" ? "text-amber-400" : "text-red-400"}`}>
                  {t(waitlistState === "duplicate" ? "waitlistDuplicate" : "waitlistError")}
                </p>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-20 px-4 bg-primary overflow-hidden">
        <span aria-hidden className="bg-outline-word bg-outline-word-dark bottom-[-0.28em]">EARN</span>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto text-center text-cream relative z-10"
        >
          <h2 className="text-3xl md:text-5xl font-bold mb-4">
            {t("ctaTitle")}
          </h2>
          <p className="text-xl text-cream/80 mb-8 max-w-2xl mx-auto">
            {t("ctaSubtitle")}
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/signup">
              <Button size="lg" className="bg-cream text-primary hover:bg-cream/90">
                {t("getStartedFree")}
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
            <Link href="/marketplace/talent">
              <Button size="lg" variant="outline" className="border-cream text-cream hover:bg-cream/10">
                {t("browseCreators")}
              </Button>
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 border-t border-line bg-cream">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
                  <Sparkles className="w-6 h-6 text-cream" />
                </div>
                <span className="text-2xl font-bold gradient-text">LumiAI</span>
              </div>
              <p className="text-ink-soft text-sm">
                {t("footerTagline")}
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-4 text-ink">{t("footerPlatform")}</h4>
              <ul className="space-y-2 text-sm text-ink-soft">
                <li><Link href="/ai-hub" className="hover:text-primary transition-colors">{t("footer.aiHub")}</Link></li>
                <li><Link href="/marketplace" className="hover:text-primary transition-colors">{t("footer.marketplace")}</Link></li>
                <li><Link href="/equipment" className="hover:text-primary transition-colors">{t("footer.rentGear")}</Link></li>
                <li><Link href="/help" className="hover:text-primary transition-colors">{t("footer.helpCenter")}</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4 text-ink">{t("footerForUsers")}</h4>
              <ul className="space-y-2 text-sm text-ink-soft">
                <li><Link href="/login" className="hover:text-primary transition-colors">{t("footer.creatorLogin")}</Link></li>
                <li><Link href="/login" className="hover:text-primary transition-colors">{t("footer.brandLogin")}</Link></li>

              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4 text-ink">{t("footerResources")}</h4>
              <ul className="space-y-2 text-sm text-ink-soft">
                <li><Link href="/guide" className="hover:text-primary transition-colors">{t("footer.platformGuide")}</Link></li>
                <li><Link href="/help" className="hover:text-primary transition-colors">{t("footer.documentation")}</Link></li>
                <li><Link href="/help" className="hover:text-primary transition-colors">{t("footer.tutorials")}</Link></li>
                <li><Link href="/help" className="hover:text-primary transition-colors">{t("footer.contactSupport")}</Link></li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-line text-center text-sm text-ink-soft">
            {t("copyright")}
          </div>
        </div>
      </footer>
    </div>
  );
}
