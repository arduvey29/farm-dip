import Link from "next/link";
import { processSteps } from "@/data/process";
import { mainProduct } from "@/data/products";
import { GheeDropMark, SectionTitle } from "@/components/ui/Ornament";
import { JourneyDriver } from "./JourneyDriver";
import { batchStates, journeyScenes } from "./JourneyScenes";

const num = (i: number) => String(i + 1).padStart(2, "0");

/**
 * Scroll-driven story of one batch, in the brand's eight steps: from buffalo milk to a strained jar.
 * The stage stays in place (beside the steps on wide screens, above them on phones) while the scenes
 * change colour with the batch; a line of ghee runs down the steps as you go. The steps are plain HTML, so the content
 * reads fully without JavaScript or motion. Driven by driveJourney() in lib/motion, which a Shopify
 * section can reuse as is.
 */
export function GheeJourney({
  id = "journey-title",
  title = "From milk to ghee, in eight steps.",
  onProcessPage = false,
  topSpace = "pt-16 lg:pt-24",
}: {
  id?: string;
  title?: string;
  /** On the how-it's-made page itself, drop the link back to it. */
  onProcessPage?: boolean;
  /** Top padding. */
  topSpace?: string;
}) {
  return (
    <section className="journey relative bg-pasture-950 text-cream" data-step="0" aria-labelledby={id}>
      <JourneyDriver />
      <div className={`wrap ${topSpace}`}>
        <div className="grid gap-4 lg:grid-cols-2 lg:items-end lg:gap-6">
          <SectionTitle id={id} title={title} tone="dark" />
          <p className="max-w-xl text-pasture-100 sm:text-lg">
            Full-fat buffalo milk, a slow flame, a night to set, a wooden madhani and a muslin cloth. No shortcuts. Scroll to follow one batch.
          </p>
        </div>
      </div>

      <div className="wrap grid pb-12 lg:grid-cols-[1fr_minmax(0,27rem)] lg:gap-x-16 lg:pt-14 lg:pb-20">
        <div
          data-stage
          className="sticky top-16 z-10 -mx-4 bg-pasture-950 px-4 pt-6 pb-4 sm:-mx-6 sm:px-6 lg:top-[calc(50vh-min(18rem,36vh))] lg:order-2 lg:mx-0 lg:self-start lg:bg-transparent lg:p-0"
        >
          <div className="batch relative mx-auto h-[42svh] max-w-xl overflow-hidden rounded-[1.5rem] text-ink-900 lg:aspect-[4/5] lg:h-auto lg:max-h-[72vh] lg:max-w-[min(27rem,57.6vh)]">
            {/* Hairline frame, like a label. */}
            <span className="pointer-events-none absolute inset-2.5 rounded-[1.05rem] border border-current opacity-15 sm:inset-3" aria-hidden />
            <div className="absolute inset-x-[18%] top-[16%] bottom-[24%] lg:inset-x-[11%] lg:top-[14%] lg:bottom-[21%]">
              {journeyScenes.map((Scene, i) => (
                <div key={i} className="scene" data-scene data-i={i} data-active={i === 0 ? "" : undefined}>
                  <Scene />
                </div>
              ))}
            </div>
            {/* Step number, what the batch is now, and the one fact that matters. */}
            {processSteps.map((step, i) => (
              <div key={step.id} data-i={i} data-active={i === 0 ? "" : undefined} aria-hidden className="fact pointer-events-none absolute inset-0">
                <p className="absolute top-5 left-6 flex items-baseline gap-1.5 font-display sm:top-6 sm:left-7">
                  <span className="text-2xl leading-none sm:text-3xl">{num(i)}</span>
                  <span className="text-xs opacity-50">/ {num(processSteps.length - 1)}</span>
                </p>
                <span className="absolute top-[1.85rem] right-6 flex gap-1 sm:top-[2.2rem] sm:right-7">
                  {processSteps.map((s, k) => (
                    <span key={s.id} className={`h-0.5 w-2.5 rounded-full bg-current sm:w-3.5 ${k <= i ? "opacity-85" : "opacity-20"}`} />
                  ))}
                </span>
                <div className="absolute right-6 bottom-5 left-6 flex items-end justify-between gap-4 border-t border-current/20 pt-3 sm:right-7 sm:bottom-6 sm:left-7">
                  <p className="font-display text-xl leading-tight sm:text-2xl">{batchStates[i]}</p>
                  <p className="text-right text-xs leading-snug opacity-75 sm:text-sm">{step.fact}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <ol className="relative mt-4 lg:order-1 lg:mt-0">
          <span className="absolute top-0 bottom-0 left-[1.4rem] w-[3px] rounded-full bg-pasture-800" aria-hidden />
          <span className="journey-fill absolute top-0 bottom-0 left-[1.4rem] w-[3px] rounded-full bg-ghee-400" aria-hidden />
          {processSteps.map((step, i) => (
            <li key={step.id} data-beat className="relative min-h-[40svh] pt-6 pl-16 lg:min-h-[52vh] lg:pt-0">
              {/* Each step's text stays pinned below (phones) or beside (wide screens) the stage until the next one pushes it on. */}
              <div className="sticky top-[calc(4rem+3.25rem+42svh)] lg:top-[calc(50vh-6rem)]">
                <span
                  data-i={i}
                  data-active={i === 0 ? "" : undefined}
                  aria-hidden
                  className="bead absolute top-0 -left-16 grid size-12 place-items-center rounded-full bg-pasture-800 font-display text-base text-pasture-100"
                >
                  {num(i)}
                </span>
                <h3 className="font-display text-2xl leading-tight text-cream sm:text-[2rem]">
                  <span className="sr-only">Step {i + 1}: </span>
                  {step.name}
                </h3>
                <p className="mt-2 max-w-md text-pasture-100 sm:mt-3 sm:text-lg">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="wrap flex flex-wrap items-center gap-3 pb-16 lg:pb-24">
        <Link href={`/products/${mainProduct.slug}`} className="btn btn-gold text-lg">
          Shop ghee
        </Link>
        {onProcessPage ? null : (
          <Link href="/how-its-made" className="btn btn-line text-cream">
            The process in detail
          </Link>
        )}
        <span className="ml-2 inline-flex items-center gap-2 text-sm text-pasture-200">
          <GheeDropMark className="h-4 w-3.5 text-ghee-400" />
          No preservatives, no additives, ever
        </span>
      </div>
    </section>
  );
}
