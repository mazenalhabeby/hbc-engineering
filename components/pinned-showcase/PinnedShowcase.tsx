"use client";
import Image, { StaticImageData } from "next/image";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import ChipGhost from "@/components/ChipGhost";

export type Slide = {
  key: string;
  tag: string;
  title: string;
  text: string;
  img: string | StaticImageData;
  bullets: string[];
};

/** Scroll-driven showcase: cards on the right drive the pinned visual on the left. */
export default function PinnedShowcase({ heading, slides }: { heading: string; slides: Slide[] }) {
  const [active, setActive] = useState(0);
  const onActive = (idx: number) => setActive(idx);

  const sectionRef = useRef<HTMLElement>(null);

  return (
    <section ref={sectionRef} className="relative overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <motion.h2
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          className="text-3xl font-extrabold text-slate-900 sm:text-4xl"
        >
          {heading}
        </motion.h2>

        <div className="mt-10 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          {/* LEFT: anchor column */}
          <div className="lg:col-span-6 lg:self-start">
            <div className="fixed-anchor-left hidden lg:block h-[56vh] min-h-[360px]" />
            {/* Mobile visual */}
            <div className="relative block lg:hidden">
              <div className="relative mb-6 h-[240px] overflow-hidden rounded-2xl bg-white/60 shadow-md ring-1 ring-black/5">
                {slides.map((s, i) => (
                  <motion.div
                    key={s.title}
                    initial={false}
                    animate={{
                      opacity: i === active ? 1 : 0,
                      scale: i === active ? 1 : 0.98,
                    }}
                    transition={{ duration: 0.35 }}
                    className="absolute inset-0"
                  >
                    <Image src={s.img} alt="" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT: scrolling cards */}
          <div className="lg:col-span-6 space-y-8">
            {slides.map((s, i) => (
              <TrackCard key={s.key} index={i} onActive={onActive}>
                <span className="text-sm font-semibold uppercase tracking-wide text-[#066eb0]">
                  {s.tag}
                </span>
                <h3 className="mt-1 text-2xl font-bold text-slate-900">
                  {s.title}
                </h3>
                <p className="mt-2 text-slate-600">{s.text}</p>
                <div className="flex flex-1 items-end ">
                  <div className="flex flex-row flex-wrap gap-2 ">
                    {s.bullets.map((b) => (
                      <ChipGhost key={b}>{b}</ChipGhost>
                    ))}
                  </div>
                </div>
              </TrackCard>
            ))}
          </div>
        </div>
      </div>

      {/* FIXED visual that fakes sticky on desktop */}
      <FixedVisualizer
        slides={slides}
        active={active}
        sectionRef={sectionRef}
        topOffset={112} // adjust if your navbar height differs
      />
    </section>
  );
}

function TrackCard({
  children,
  index,
  onActive,
}: {
  children: React.ReactNode;
  index: number;
  onActive: (i: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-30% 0px -50% 0px", amount: 0.3 });

  useEffect(() => {
    if (inView) onActive(index);
  }, [inView, index, onActive]);

  return (
    <motion.article
      ref={ref}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false, amount: 0.5 }}
      transition={{ duration: 0.5 }}
      className="rounded-3xl border border-white/60 bg-white/70 p-6 shadow-sm backdrop-blur min-h-96 flex flex-col"
    >
      {children}
    </motion.article>
  );
}


/** ------- FIXED visual that aligns to the left grid column while section is in view ------- */
function FixedVisualizer({
  slides,
  active,
  sectionRef,
  topOffset = 112,
  insetTop = 120,
  insetBottom = 45,
}: {
  slides: { img: string | StaticImageData; title: string }[];
  active: number;
  sectionRef: React.RefObject<HTMLElement | null>;
  topOffset?: number;
  insetTop?: number;
  insetBottom?: number;
}) {
  const [box, setBox] = useState<{ left: number; width: number } | null>(null);
  const [fixedTop, setFixedTop] = useState<number>(topOffset);
  const [visible, setVisible] = useState(false);

  const anchorRef = useRef<HTMLDivElement | null>(null);
  const probeRef = useRef<HTMLDivElement | null>(null);
  const boundsRef = useRef<{ top: number; bottom: number } | null>(null);
  const cardHRef = useRef<number>(0);

  useLayoutEffect(() => {
    const measure = () => {
      if (!sectionRef.current) return;

      const anchor = sectionRef.current.querySelector(
        ".fixed-anchor-left"
      ) as HTMLDivElement | null;

      if (anchor) {
        anchorRef.current = anchor;
        const r = anchor.getBoundingClientRect();
        setBox({
          left: r.left + window.scrollX,
          width: r.width,
        });
      }

      const sr = sectionRef.current.getBoundingClientRect();
      boundsRef.current = {
        top: sr.top + window.scrollY,
        bottom: sr.bottom + window.scrollY,
      };

      if (probeRef.current) {
        cardHRef.current = probeRef.current.getBoundingClientRect().height;
      }
    };

    measure();
    const on = () => requestAnimationFrame(measure);
    window.addEventListener("resize", on);
    window.addEventListener("scroll", on, { passive: true });

    return () => {
      window.removeEventListener("resize", on);
      window.removeEventListener("scroll", on);
    };
  }, [sectionRef]);

  useEffect(() => {
    const update = () => {
      if (!boundsRef.current) return;

      const { top: sectionTopAbs, bottom: sectionBottomAbs } =
        boundsRef.current;
      const scrollY = window.scrollY;
      const boxH = cardHRef.current || 0;

      const desiredViewportTop = topOffset;

      const sectionTopInViewport = sectionTopAbs - scrollY;
      const sectionBottomInViewport = sectionBottomAbs - scrollY;

      const minTop = sectionTopInViewport + insetTop;
      const maxTop = sectionBottomInViewport - insetBottom - boxH;

      const clampedTop = Math.min(
        Math.max(desiredViewportTop, minTop),
        Math.max(minTop, maxTop)
      );

      const willShow = clampedTop >= minTop - 1 && clampedTop <= maxTop + 1;
      setVisible(willShow);
      setFixedTop(clampedTop);
    };

    update();
    const on = () => requestAnimationFrame(update);
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);

    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, [topOffset, insetTop, insetBottom]);

  return (
    <div className="pointer-events-none hidden lg:block">
      {box && (
        <motion.div
          style={{
            position: "fixed",
            top: fixedTop,
            left: box.left,
            width: box.width,
            opacity: visible ? 1 : 0,
            zIndex: 10,
          }}
          transition={{ duration: 0.25 }}
        >
          <div
            ref={probeRef}
            className="relative h-[56vh] min-h-[360px] overflow-hidden rounded-3xl bg-white/60 shadow-xl ring-1 ring-black/5"
          >
            {slides.map((s, i) => (
              <motion.div
                key={s.title}
                initial={false}
                animate={{
                  opacity: i === active ? 1 : 0,
                  scale: i === active ? 1 : 0.98,
                }}
                transition={{ duration: 0.45, ease: "easeOut" }}
                className="absolute inset-0"
              >
                <Image
                  src={s.img}
                  alt=""
                  fill
                  sizes="(max-width:1024px) 90vw, 640px"
                  className="object-cover"
                  priority={i === 0}
                />
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(160px_160px_at_0%_0%,rgba(255,255,255,0.45),transparent_60%)]" />
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
