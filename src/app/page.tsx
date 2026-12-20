import Link from "next/link";
import {
  ArrowRight,
  Sparkles,
  BookOpen,
  Clock,
  Layers,
  Tag,
  Wrench,
  ShieldCheck,
  Star,
  Zap,
  GraduationCap,
  Lightbulb,
} from "lucide-react";
import { getSession } from "@/lib/auth";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import TechText from "@/components/TechText";
import WarpText from "@/components/WarpText";
import TiltedCard, { TiltedCardLayer } from "@/components/TiltedCard";
import HeroSubtitle from "@/components/HeroSubtitle";
import HowItWorksBounce from "@/components/HowItWorksBounce";

const PRICING_FACTORS = [
  {
    title: "Theme & Subject",
    badge: "Discussed in chat",
    description:
      "Arts, Commerce, Business Studies, Science, or Computer Science — we review the depth your topic needs before quoting.",
    icon: BookOpen,
    accent: "text-teal-600 bg-teal-50",
  },
  {
    title: "Deadline Timeline",
    badge: "Flexible",
    description:
      "Whether it's an urgent submission or a relaxed schedule, let us know your date and we'll agree on a fair turnaround.",
    icon: Clock,
    accent: "text-amber-600 bg-amber-50",
  },
  {
    title: "Project Type",
    badge: "Custom Quote",
    description:
      "PPTs, File/Reports, Research Papers, or Working Models — pricing is tailored to the exact format you need.",
    icon: Layers,
    accent: "text-indigo-600 bg-indigo-50",
  },
  {
    title: "Budget & Coupons",
    badge: "Student-friendly",
    description:
      "Share your preferred INR (₹) budget range and coupon codes like STUDENT10 so Admin can tailor the best possible quote.",
    icon: Tag,
    accent: "text-emerald-600 bg-emerald-50",
  },
  {
    title: "Custom Requirements",
    badge: "1-on-1 Review",
    description:
      "Need extra charts, APA citations, viva Q&A scripts, or custom branding? Discuss everything directly in Admin Chat.",
    icon: Wrench,
    accent: "text-rose-600 bg-rose-50",
  },
];

export default async function HomePage() {
  const session = await getSession();
  const user = session
    ? {
      id: session.userId,
      name: session.name,
      email: session.email,
      role: session.role,
    }
    : null;

  const primaryCtaHref = user
    ? user.role === "ADMIN"
      ? "/admin"
      : "/student/new"
    : "/register";

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar user={user} />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="relative overflow-hidden border-b border-slate-200/70 bg-gradient-to-b from-white/75 via-brand-50/30 to-transparent dark:border-slate-800/80 dark:from-slate-950/55 dark:via-indigo-950/20 dark:to-transparent">
          <div className="pointer-events-none absolute -top-24 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-gradient-to-r from-brand-200/35 via-sky-200/30 to-amber-200/35 blur-3xl" />

          <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 sm:pb-24 sm:pt-16">
            <div className="grid items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 rounded-full border border-brand-200/80 bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-brand-700 shadow-sm">
                  <Lightbulb className="h-3.5 w-3.5 text-spark-500" />
                  <span>Student-Friendly Academic Project Platform</span>
                </div>

                <div className="mt-5">
                  <h1 className="sr-only">YOUR PE&apos;s — Project Executors</h1>
                  <div className="h-[118px] w-full max-w-[540px] text-slate-900 dark:text-white sm:h-[145px]">
                    <TechText
                      text="YOUR   PE's"
                      fontWeight={900}
                      fontSize={150}
                      align="left"
                      color="currentColor"
                      accentColor="#6366F1"
                      reveal="letter"
                      dashLength={4}
                      dashGap={2}
                      specks={15}
                      intro="none"
                      introDuration={2}
                      clickKick
                      guides={false}
                    />
                  </div>
                  <p className="-mt-2 text-xs font-bold uppercase tracking-[0.26em] text-slate-500 sm:text-sm">
                    Project Executors
                  </p>
                </div>

                <div className="mt-4 max-w-[560px] text-slate-900 dark:text-white">
                  <WarpText
                    text={"Your Idea + Our Execution\n= Your Perfect Project"}
                    color="currentColor"
                    align="left"
                    warpStrength={0.08}
                    warpScale={1.7}
                    speed={0.55}
                    lens="bulge"
                    pointerInfluence={0.42}
                    pointerStrength={0.38}
                    refraction={0.018}
                    chromatic={0.35}
                    idleDrift={0.2}
                    ripple
                    clickRipple
                    intro
                    fontSize="clamp(1.6rem, 3.6vw, 2.5rem)"
                    fontWeight={800}
                    letterSpacing="-0.04em"
                    lineHeight={1.08}
                    style={{ height: "112px" }}
                  />
                </div>

                <HeroSubtitle />

                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <Link href={primaryCtaHref} className="btn-primary px-6 py-3 text-base">
                    {user
                      ? user.role === "ADMIN"
                        ? "Open Admin Dashboard"
                        : "Submit a Project Request"
                      : "Get Started"}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  {!user && (
                    <Link href="/login" className="btn-secondary px-6 py-3 text-base">
                      Login
                    </Link>
                  )}
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-semibold text-slate-600 sm:text-sm">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-emerald-500" />
                    Price confirmed in 24 hrs
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Zap className="h-4 w-4 text-spark-500" />
                    Use code{" "}
                    <code className="rounded border border-amber-200 bg-amber-100 px-1.5 py-0.5 font-bold text-amber-800 dark:border-amber-400/30 dark:bg-amber-500/20 dark:text-amber-300">
                      STUDENT10
                    </code>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Star className="h-4 w-4 fill-spark-400 text-spark-400" />
                    4.9/5 Student Rating
                  </span>
                </div>
              </div>

              {/* Right App-Like Preview Card */}
              <div className="lg:col-span-5">
                <div className="card relative overflow-hidden p-5 sm:p-6">
                  <div className="absolute right-0 top-0 h-28 w-28 rounded-bl-full bg-gradient-to-bl from-spark-100/70 to-transparent" />
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
                        Live Request Preview
                      </p>
                      <h2 className="mt-0.5 text-lg font-bold text-slate-900">
                        Smart Solar Waste Segregator
                      </h2>
                    </div>
                    <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                      In Progress
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                    <div className="rounded-xl bg-slate-50 p-3">
                      <p className="text-slate-500">Theme</p>
                      <p className="mt-0.5 font-bold text-slate-800">Science</p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-3">
                      <p className="text-slate-500">Project Type</p>
                      <p className="mt-0.5 font-bold text-slate-800">Working Model</p>
                    </div>
                    <div className="rounded-xl bg-slate-50 p-3">
                      <p className="text-slate-500">Confirmed Price</p>
                      <p className="mt-0.5 font-bold text-emerald-700 tabular-nums">
                        ₹2,100 <span className="font-normal text-slate-400">· Agreed in chat</span>
                      </p>
                    </div>
                    <div className="rounded-xl bg-amber-50/70 p-3">
                      <p className="text-amber-700">Timeline</p>
                      <p className="mt-0.5 font-bold text-amber-800">Due in 2 days</p>
                    </div>
                  </div>

                  <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/80 p-3.5">
                    <div className="flex items-start gap-2.5">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-500 text-white">
                        <GraduationCap className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-800">YOUR PE&apos;s Admin</span>
                          <span className="text-[10px] text-slate-400">10:24 AM</span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-600">
                          Confirmed at ₹2,100 with STUDENT10! We&apos;ll include your labeled chart and viva script too.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between rounded-xl bg-gradient-to-r from-brand-500 to-blue-600 px-4 py-3 text-white">
                    <div>
                      <p className="text-[11px] font-medium text-indigo-100">Have a project in mind?</p>
                      <p className="text-sm font-bold">Chat Directly with Admin</p>
                    </div>
                    <Link
                      href={primaryCtaHref}
                      className="rounded-lg bg-white/20 px-3 py-1.5 text-xs font-semibold backdrop-blur transition hover:bg-white/30"
                    >
                      Start Chat →
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS - 5 STEPS */}
        <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-600">
              How It Works
            </span>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              From idea to delivery in 5 simple steps
            </h2>
            <p className="mt-3 text-sm text-slate-600 sm:text-base">
              We don&apos;t just do projects... We turn your ideas into reality!
            </p>
          </div>

          <HowItWorksBounce />
        </section>

        {/* PRICING & CHARGES OVERVIEW */}
        <section
          id="pricing"
          className="border-y border-slate-200/80 bg-white/70 py-16 backdrop-blur-[2px] dark:border-slate-800/80 dark:bg-slate-950/60 sm:py-20"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-spark-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-spark-600">
                  Pricing &amp; Charges
                </span>
                <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                  &ldquo;Fair Prices + Quality Work = Happy Students&rdquo;
                </h2>
                <p className="mt-3 text-sm text-slate-600 sm:text-base">
                  No rigid formula or hidden fees. Every project is quoted personally after we chat about these five factors and agree on a fair price in INR (₹) within 24 hours.
                </p>
              </div>
              <Link href={primaryCtaHref} className="btn-primary shrink-0">
                Discuss with Admin
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {PRICING_FACTORS.map((factor, index) => {
                const Icon = factor.icon;
                return (
                  <TiltedCard
                    key={factor.title}
                    containerWidth="100%"
                    containerHeight="216px"
                    imageWidth="100%"
                    imageHeight="216px"
                    radius={16}
                    rotateAmplitude={10}
                    scaleOnHover={1.03}
                    glare={0.28}
                    glareColor="#818cf8"
                    shadow={0.22}
                    parallax={1}
                    showTooltip={false}
                    intro
                    introDelay={index * 70}
                  >
                    <div className="h-full w-full rounded-2xl border border-slate-200/90 bg-slate-50/70 transition-colors hover:border-brand-200 hover:bg-white dark:border-slate-700/80 dark:bg-slate-900/90 dark:hover:border-indigo-400/50 dark:hover:bg-slate-800/90">
                      <TiltedCardLayer depth={12} className="flex h-full flex-col p-5">
                        <div className="flex items-center justify-between gap-3">
                          <div
                            className={`flex h-10 w-10 items-center justify-center rounded-xl ${factor.accent}`}
                          >
                            <Icon className="h-5 w-5" />
                          </div>
                          <span className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-700 tabular-nums">
                            {factor.badge}
                          </span>
                        </div>
                        <h3 className="mt-4 text-base font-bold text-slate-900">
                          {factor.title}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                          {factor.description}
                        </p>
                      </TiltedCardLayer>
                    </div>
                  </TiltedCard>
                );
              })}

              {/* Highlighted Student Coupon Card */}
              <TiltedCard
                containerWidth="100%"
                containerHeight="216px"
                imageWidth="100%"
                imageHeight="216px"
                radius={16}
                rotateAmplitude={12}
                scaleOnHover={1.04}
                glare={0.45}
                glareColor="#ffffff"
                shadow={0.45}
                parallax={1.1}
                showTooltip={false}
                intro
                introDelay={350}
                captionText="Click to see all coupons"
                backContent={
                  <div className="flex h-full w-full flex-col justify-between rounded-2xl bg-gradient-to-br from-indigo-700 via-brand-600 to-blue-700 p-5 text-white">
                    <div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-bold">
                        <Tag className="h-3.5 w-3.5 text-spark-300" />
                        Active Coupon Codes
                      </span>
                      <div className="mt-3 space-y-2 text-xs">
                        <div className="flex items-center justify-between rounded-lg bg-white/15 px-3 py-1.5">
                          <span className="font-bold tracking-wide">STUDENT10</span>
                          <span className="text-spark-200 font-semibold">10% OFF</span>
                        </div>
                        <div className="flex items-center justify-between rounded-lg bg-white/15 px-3 py-1.5">
                          <span className="font-bold tracking-wide">WELCOME15</span>
                          <span className="text-spark-200 font-semibold">15% OFF</span>
                        </div>
                        <div className="flex items-center justify-between rounded-lg bg-white/15 px-3 py-1.5">
                          <span className="font-bold tracking-wide">GROUP20</span>
                          <span className="text-spark-200 font-semibold">20% OFF</span>
                        </div>
                      </div>
                    </div>
                    <p className="text-[11px] text-indigo-100">
                      Click again to flip back
                    </p>
                  </div>
                }
              >
                <div className="h-full w-full rounded-2xl bg-gradient-to-br from-brand-600 via-brand-500 to-blue-600 text-white">
                  <TiltedCardLayer depth={16} className="flex h-full flex-col justify-between p-5">
                    <div>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-bold">
                        <Sparkles className="h-3.5 w-3.5 text-spark-300" />
                        Student Perks
                      </span>
                      <h3 className="mt-3 text-lg font-extrabold">
                        Instant Coupon Discounts
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-indigo-100">
                        Mention a valid coupon code in your request and Admin will apply the discount when confirming your custom quote in chat.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <span className="rounded-lg bg-white/15 px-2.5 py-1 text-xs font-bold tracking-wide backdrop-blur">
                        STUDENT10 · 10% OFF
                      </span>
                      <span className="rounded-lg bg-white/15 px-2.5 py-1 text-xs font-bold tracking-wide backdrop-blur">
                        WELCOME15 · 15% OFF
                      </span>
                    </div>
                  </TiltedCardLayer>
                </div>
              </TiltedCard>
            </div>
          </div>
        </section>

        {/* CTA STRIP */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="overflow-hidden rounded-3xl bg-slate-900 px-6 py-12 text-center text-white sm:px-12">
            <div className="mx-auto max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-spark-300">
                Ready to shine in class?
              </p>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-4xl">
                Submit your project request in under 2 minutes
              </h2>
              <p className="mt-3 text-sm text-slate-300 sm:text-base">
                Join students using YOUR PE&apos;s for crisp reports, standout PPTs, research papers, and exhibition-ready models.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/register"
                  className="keep-light inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-slate-900 shadow-sm transition hover:bg-spark-100"
                >
                  Create Student Account
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/login"
                  className="keep-light inline-flex items-center gap-2 rounded-xl border border-slate-600 px-6 py-3 text-sm font-semibold text-slate-100 transition hover:border-slate-400 hover:bg-slate-800"
                >
                  Login to Existing Account
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
