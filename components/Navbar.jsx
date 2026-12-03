"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { ArrowRight, Clock, Phone } from "lucide-react";
import { getUpcomingSundayEvent } from "@/lib/sundayEvent";

export default function Navbar({ onBookTable }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [showAnnouncement, setShowAnnouncement] = useState(false);
  const [eventDateLabel, setEventDateLabel] = useState("");
  
  // Real-time Countdown timer for the upcoming Sunday event (Mon-Sat active, hidden all day Sunday)
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });

    const updateCountdown = () => {
      const now = Date.now();
      const { isSunday, targetTimestamp, shortDateUpper } = getUpcomingSundayEvent(now);

      if (isSunday) {
        setShowAnnouncement(false);
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }

      const difference = Math.max(0, targetTimestamp - now);
      setEventDateLabel(shortDateUpper);
      setShowAnnouncement(true);

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      setTimeLeft({ days, hours, minutes, seconds });
    };

    // Initial check & 1s interval (kept running so Sunday -> Monday transition resumes automatically)
    updateCountdown();
    const timer = setInterval(updateCountdown, 1000);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      clearInterval(timer);
    };
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 z-50">
      
      {/* ===================== TOP ANNOUNCEMENT BAR ===================== */}
      {/* Automatically hidden all day Sunday (IST) and resumes Monday 12:00 AM IST */}
      {showAnnouncement && (
        <div className="bg-[#14100b]/95 border-b border-[#3d3221]/70 backdrop-blur-md text-[11px] sm:text-xs text-[#e4c489] py-1.5 px-3 sm:px-6 transition-all duration-300">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
            
            {/* Left: Event Title with glowing amber dot */}
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <span className="relative flex h-2 w-2 flex-shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500 shadow-[0_0_8px_#f59e0b]" />
              </span>
              <span className="tracking-wide uppercase font-medium truncate text-[10px] sm:text-xs">
                <span className="text-[#cba158] font-bold">
                  {eventDateLabel ? `SUNDAY (${eventDateLabel})` : "THIS SUNDAY"}
                </span>
                <span className="hidden sm:inline">: Grand Heritage Feast &amp; Live Music</span>
              </span>
            </div>

            {/* Right: Real-time Countdown Timer & Small Book Table Button */}
            <div className="flex items-center gap-1.5 sm:gap-3 flex-shrink-0">
              <div className="flex items-center gap-1 sm:gap-1.5 font-mono text-[10px] sm:text-xs text-[#f4ede4] bg-black/40 border border-white/10 px-1.5 sm:px-2 py-0.5 rounded">
                <Clock className="w-3 h-3 text-[#cba158] hidden xs:block sm:block" />
                <span>{timeLeft.days}d</span>
                <span className="text-[#cba158]">:</span>
                <span>{String(timeLeft.hours).padStart(2, "0")}h</span>
                <span className="text-[#cba158]">:</span>
                <span>{String(timeLeft.minutes).padStart(2, "0")}m</span>
                <span className="text-[#cba158]">:</span>
                <span>{String(timeLeft.seconds).padStart(2, "0")}s</span>
              </div>

              <button
                onClick={onBookTable}
                className="bg-[#cba158] hover:bg-[#dcb56d] text-[#0c0c0d] font-bold text-[10px] sm:text-[11px] uppercase tracking-wider px-2 sm:px-3.5 py-1 rounded transition duration-200 flex items-center gap-1 shadow-sm active:scale-95 cursor-pointer whitespace-nowrap"
              >
                <span className="sm:hidden">BOOK</span>
                <span className="hidden sm:inline">BOOK TABLE</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ===================== MAIN NAVBAR ===================== */}
      <nav
        className={`transition-all duration-300 ${
          isScrolled
            ? "bg-[#0c0c0d]/95 backdrop-blur-md border-b border-white/10 py-2 sm:py-2.5 shadow-2xl"
            : "bg-gradient-to-b from-black/85 via-black/40 to-transparent py-2 sm:py-3 border-b border-white/5"
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-2 sm:gap-4">
            
            {/* Left: Brand Logo & Title */}
            <a href="#home" className="flex items-center gap-2 sm:gap-3 group min-w-0">
              <div className="relative w-9 h-9 sm:w-11 sm:h-11 rounded-full overflow-hidden border border-[#cba158]/90 bg-[#101114] flex-shrink-0 shadow-md group-hover:border-[#cba158] transition">
                <Image
                  src="/logo.png"
                  alt="Mahalakshmi Logo"
                  fill
                  className="object-cover"
                  priority
                />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-serif text-[13px] sm:text-lg lg:text-xl font-normal tracking-[0.12em] sm:tracking-[0.18em] text-[#f4ede4] group-hover:text-[#cba158] transition duration-200 uppercase leading-none truncate">
                  Mahalakshmi
                </span>
                <span className="text-[7.5px] sm:text-[9.5px] uppercase tracking-[0.18em] sm:tracking-[0.25em] text-[#8e8b86] group-hover:text-neutral-300 transition mt-1 leading-none font-medium truncate">
                  Family Restaurant
                </span>
              </div>
            </a>

            {/* Right: Call & BOOK TABLE Buttons */}
            <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
              <a
                href="tel:+919148278837"
                aria-label="Call +91 91482 78837"
                title="Call +91 91482 78837"
                className="h-9 w-9 sm:h-10 sm:w-auto sm:px-4 border border-[#cba158]/40 sm:border-white/20 hover:border-[#cba158] hover:bg-[#cba158]/10 text-[#f4ede4] hover:text-[#cba158] text-xs uppercase tracking-widest rounded-lg sm:rounded transition duration-200 font-medium whitespace-nowrap active:scale-95 inline-flex items-center justify-center gap-2 shadow-sm bg-black/40"
              >
                <Phone className="w-4 h-4 text-[#cba158] flex-shrink-0" />
                <span className="hidden sm:inline">CALL NOW</span>
              </a>

              <button
                onClick={onBookTable}
                className="h-9 sm:h-10 border border-[#cba158]/80 hover:border-[#cba158] hover:bg-[#cba158] hover:text-[#0c0c0d] text-[#cba158] text-[10.5px] sm:text-xs uppercase tracking-wider sm:tracking-widest px-3 sm:px-5 rounded-lg sm:rounded transition duration-200 font-medium whitespace-nowrap active:scale-95 cursor-pointer shadow-sm inline-flex items-center justify-center"
              >
                BOOK TABLE
              </button>
            </div>

          </div>
        </div>
      </nav>

    </header>
  );
}
