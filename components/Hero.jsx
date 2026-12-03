"use client";

import Image from "next/image";
import { Beer, Utensils, CalendarCheck, Compass } from "lucide-react";
import { atmosphereImages } from "@/data/restaurantData";

export default function Hero({ onOpenReservation, onOpenHighlights }) {
  const eventCards = [
    {
      icon: Beer,
      label: "1+1 BEER OFFER",
      value: "Double Cheers on Tap",
    },
    {
      icon: Utensils,
      label: "UNLIMITED FEAST",
      value: "Royal Spread @ ₹999/-",
    },
  ];

  return (
    <section
      id="home"
      className="relative flex flex-col justify-center min-h-[100svh] sm:min-h-[100dvh] overflow-hidden pt-28 sm:pt-28 pb-10 sm:pb-8"
    >
      {/* Anchor for backward compatibility & direct routing */}
      <div id="event" className="absolute -top-28" />
      <div id="hero" className="absolute -top-28" />

      {/* ===================== BACKGROUND IMAGE LAYER ===================== */}
      <div className="absolute inset-0 z-0">
        <Image
          src={atmosphereImages.hero}
          alt="Mahalakshmi Spice Heritage Grand Sunday Feast - 1+1 Beer Offer & Unlimited Food"
          fill
          priority
          className="object-cover object-center scale-105 transition-transform duration-1000 ease-out"
        />
        {/* Dark cinematic vignette overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0c0c0d] via-[#0c0c0d]/80 to-[#0c0c0d]/65" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0c0c0d]/90 via-[#0c0c0d]/60 to-[#0c0c0d]/40" />
        <div className="absolute inset-0 bg-black/40" />

        {/* Ambient Warm Golden Glow */}
        <div className="absolute top-1/4 left-1/3 -translate-x-1/2 -translate-y-1/2 w-[350px] sm:w-[650px] h-[350px] sm:h-[650px] bg-[#cba158]/12 rounded-full blur-[130px] pointer-events-none" />
      </div>

      {/* ===================== HERO MAIN CONTENT CONTAINER ===================== */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex flex-col justify-start sm:justify-center sm:flex-1">
        
        <div className="max-w-4xl py-2 text-center sm:text-left">
          
          {/* Top Pill Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full border border-[#cba158]/45 bg-[#cba158]/10 backdrop-blur-md mb-3 shadow-sm">
            <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-amber-400 shadow-[0_0_8px_#f59e0b] animate-pulse" />
            <span className="text-[10px] sm:text-xs uppercase tracking-[0.16em] text-[#d4a853] font-semibold">
              SUNDAY HERITAGE FEAST
            </span>
          </div>

          {/* Headline */}
          <h1 className="font-serif text-[26px] sm:text-4xl md:text-5xl lg:text-[46px] xl:text-[54px] 2xl:text-[60px] font-normal tracking-tight text-[#f4ede4] leading-[1.12] uppercase">
            DOUBLE THE CHEERS.<br />
            UNLIMITED HERITAGE FEAST.<br />
            <span className="text-[#cba158] font-medium">JUST ₹999/-</span>
          </h1>

          {/* Subtitle / Brand Signature */}
          <p className="font-serif italic text-[11px] sm:text-xs md:text-sm lg:text-base text-[#cba158] tracking-[0.12em] sm:tracking-[0.16em] uppercase font-light mt-2">
            Mahalakshmi Spice Heritage &bull; Royal Family Dining
          </p>

          {/* Description Paragraph */}
          <p className="mt-2.5 sm:mt-3 text-xs sm:text-sm md:text-base text-neutral-300 font-light leading-relaxed max-w-xl mx-auto sm:mx-0">
            Enjoy live clay-tandoor dishes, authentic regional flavours, 1+1 chilled beer, and live acoustic melodies under the palms.
          </p>

          {/* 2 Event Feature Cards: 1+1 BEER & UNLIMITED SPREAD */}
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 mt-4 lg:mt-5 max-w-md sm:max-w-lg mx-auto sm:mx-0 text-left">
            {eventCards.map((card, idx) => {
              const Icon = card.icon;
              return (
                <div
                  key={idx}
                  className="bg-black/60 backdrop-blur-md border border-white/10 hover:border-[#cba158]/50 rounded-xl p-2.5 sm:p-3 transition duration-200 flex items-center gap-2 sm:gap-3 shadow-md group"
                >
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#cba158]/15 border border-[#cba158]/30 flex items-center justify-center flex-shrink-0 text-[#cba158] group-hover:bg-[#cba158] group-hover:text-[#0c0c0d] transition duration-200">
                    <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="block text-[8.5px] sm:text-[9.5px] text-neutral-400 uppercase tracking-wider font-semibold leading-none mb-1">
                      {card.label}
                    </span>
                    <span className="block text-[11px] sm:text-xs lg:text-sm text-[#f4ede4] font-medium leading-tight">
                      {card.value}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Action CTA Buttons */}
          <div className="mt-4 sm:mt-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-4 max-w-md sm:max-w-none mx-auto sm:mx-0">
            
            {/* Primary Button */}
            <button
              onClick={onOpenReservation}
              className="w-full sm:w-auto bg-[#cba158] hover:bg-[#dcb56d] text-[#0c0c0d] font-bold text-xs md:text-sm uppercase tracking-wider px-6 sm:px-7 py-3 sm:py-3.5 rounded-xl shadow-xl shadow-[#cba158]/20 flex items-center justify-center gap-2 active:scale-95 transition cursor-pointer whitespace-nowrap"
            >
              <CalendarCheck className="w-4 h-4 text-[#0c0c0d] flex-shrink-0" />
              <span>Claim ₹999 Offer &amp; Book</span>
            </button>

            {/* Secondary Button */}
            <button
              onClick={onOpenHighlights}
              className="w-full sm:w-auto border border-white/20 hover:border-[#cba158] hover:text-[#cba158] text-neutral-200 text-xs md:text-sm uppercase tracking-wider px-5 sm:px-6 py-3 sm:py-3.5 rounded-xl backdrop-blur-sm bg-black/45 flex items-center justify-center gap-2 active:scale-95 transition cursor-pointer whitespace-nowrap"
            >
              <Compass className="w-4 h-4 text-[#cba158] flex-shrink-0" />
              <span>Explore Highlights</span>
            </button>
          </div>

          {/* Bottom Micro-note */}
          <div className="text-[10.5px] sm:text-xs text-neutral-400 mt-3 sm:mt-3.5 flex items-center justify-center sm:justify-start gap-2 font-light">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 flex-shrink-0" />
            <span>25 prime tables available &bull; Priority Sunday seating</span>
          </div>

        </div>

      </div>
    </section>
  );
}
