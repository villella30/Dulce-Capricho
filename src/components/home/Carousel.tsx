"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";

import { Button } from "@/components/ui/button";
import type { HeroSlide } from "@/lib/content";

interface CarouselProps {
  slides: readonly HeroSlide[];
}

export function Carousel({ slides }: CarouselProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [focusPaused, setFocusPaused] = useState(false);
  const [visible, setVisible] = useState(true);
  const [manualAnnouncement, setManualAnnouncement] = useState("");

  const esPlaceholder =
    slides.length === 0 ||
    slides.every(
      (slide) =>
        slide.alt.trimStart().startsWith("[PENDIENTE]") ||
        slide.url.includes("tortaEspecial"),
    );
  const navegable = slides.length > 1 && !esPlaceholder;

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const actualizar = () => setReducedMotion(media.matches);
    actualizar();
    media.addEventListener("change", actualizar);
    return () => media.removeEventListener("change", actualizar);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.35 },
    );
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onVisibility = () =>
      setVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVisibility);
    return () =>
      document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    if (
      !navegable ||
      paused ||
      hoverPaused ||
      focusPaused ||
      !visible ||
      reducedMotion
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % slides.length);
    }, 6000);

    return () => window.clearInterval(timer);
  }, [
    navegable,
    paused,
    hoverPaused,
    focusPaused,
    visible,
    reducedMotion,
    slides.length,
  ]);

  const navegar = (nextIndex: number, manual = true) => {
    if (!navegable) return;
    setActiveIndex(
      (nextIndex + slides.length) % slides.length,
    );
    if (manual) {
      setPaused(true);
      setManualAnnouncement(
        `Foto ${((nextIndex + slides.length) % slides.length) + 1} de ${slides.length}`,
      );
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      navegar(activeIndex - 1);
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      navegar(activeIndex + 1);
    }
  };

  return (
    <div
      ref={rootRef}
      role="region"
      aria-roledescription="carrusel"
      aria-label="Fotos de tortas de Dulce Capricho"
      tabIndex={0}
      onKeyDown={onKeyDown}
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
      onFocus={() => setFocusPaused(true)}
      onBlur={() => setFocusPaused(false)}
      onPointerDown={() => setPaused(true)}
      className="w-full min-w-0"
    >
      <div className="absolute -inset-3 -rotate-[1deg] rounded-[24px] bg-rosa-pastel/70 sm:-inset-4" aria-hidden="true" />
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[20px] border border-borde-sutil bg-fondo-banda sm:aspect-[5/4] lg:aspect-[7/6]">
        {esPlaceholder ? (
          <div
            role="img"
            aria-label="Fotos pendientes de confirmar"
            className="absolute inset-0 flex flex-col items-center justify-center gap-6 px-6 text-center"
          >
            <Image
              src="/brand/LogoDC.jpeg"
              alt="Dulce Capricho"
              width={180}
              height={180}
              className="h-auto w-[min(170px,48%)] object-contain"
              priority
            />
            <span className="rounded-sm border border-borde-sutil bg-fondo-base px-3 py-2 text-caption text-texto-cuerpo">
              Fotos pendientes de confirmar
            </span>
          </div>
        ) : (
          slides.map((slide, index) => (
            <div
              key={`${slide.url}-${index}`}
              role="group"
              aria-roledescription="diapositiva"
              aria-label={`${index + 1} de ${slides.length}`}
              aria-hidden={activeIndex !== index}
              className={[
                "absolute inset-0 transition-opacity",
                reducedMotion ? "duration-0" : "duration-[650ms]",
                "ease-marca",
                activeIndex === index ? "opacity-100" : "opacity-0",
              ].join(" ")}
            >
              <Image
                src={slide.url}
                alt={slide.alt}
                fill
                sizes="(max-width: 1023px) 100vw, 520px"
                priority={index === 0}
                className="object-cover object-center"
              />
            </div>
          ))
        )}
      </div>

      {navegable && (
        <div className="mt-3 flex min-h-11 items-center justify-between gap-3">
          <div className="flex items-center" aria-label="Elegir foto">
            {slides.map((slide, index) => (
              <button
                key={`indicator-${slide.url}-${index}`}
                type="button"
                aria-label={`Ir a la foto ${index + 1} de ${slides.length}`}
                aria-current={activeIndex === index ? "true" : undefined}
                onClick={() => navegar(index)}
                className="focus-marca flex size-11 items-center justify-center rounded-sm"
              >
                <span
                  aria-hidden="true"
                  className={[
                    "block h-2 rounded-sm transition-[width,background-color]",
                    activeIndex === index
                      ? "w-5 bg-rosa-frutilla"
                      : "w-2 bg-chocolate/35",
                  ].join(" ")}
                />
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="rounded-[10px]"
              aria-label="Foto anterior"
              onClick={() => navegar(activeIndex - 1)}
            >
              <ChevronLeft aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="rounded-[10px]"
              aria-label="Foto siguiente"
              onClick={() => navegar(activeIndex + 1)}
            >
              <ChevronRight aria-hidden="true" />
            </Button>
            {!reducedMotion && (
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="rounded-[10px]"
                aria-label={paused ? "Reanudar carrusel" : "Pausar carrusel"}
                aria-pressed={paused}
                onClick={() => setPaused((current) => !current)}
              >
                {paused ? (
                  <Play aria-hidden="true" />
                ) : (
                  <Pause aria-hidden="true" />
                )}
              </Button>
            )}
          </div>
        </div>
      )}

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {manualAnnouncement}
      </p>
    </div>
  );
}
