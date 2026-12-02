import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar, MapPin, ArrowRight, Sparkles, Radio, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

interface ShilohSchedule {
  year: number;
  theme: string;
  scripture: string;
  dateRangeLabel: string;
  status: 'upcoming' | 'live';
  liveDay?: number;
  targetMs: number;
}

const SHILOH_2026_START_MS = new Date('2026-12-08T18:00:00+01:00').getTime();
const SHILOH_2026_END_MS = new Date('2026-12-13T13:00:00+01:00').getTime();
const MS_PER_DAY = 86_400_000;

/** Computes the second Tuesday of December at 18:00 WAT (UTC+1) for post-2026 rollover. */
function getAnnualShilohWindow(year: number): { startMs: number; endMs: number; label: string } {
  const dec1 = new Date(Date.UTC(year, 11, 1));
  const dayOfWeek = dec1.getUTCDay(); // 0 = Sun, 2 = Tue
  const firstTuesdayDate = 1 + ((2 - dayOfWeek + 7) % 7);
  const secondTuesdayDate = firstTuesdayDate + 7;
  const sundayEndDate = secondTuesdayDate + 5;

  const pad = (n: number) => String(n).padStart(2, '0');
  const startMs = new Date(`${year}-12-${pad(secondTuesdayDate)}T18:00:00+01:00`).getTime();
  const endMs = new Date(`${year}-12-${pad(sundayEndDate)}T13:00:00+01:00`).getTime();
  return {
    startMs,
    endMs,
    label: `December ${secondTuesdayDate} – ${sundayEndDate}, ${year}`,
  };
}

function getShilohSchedule(nowMs: number): ShilohSchedule {
  if (nowMs < SHILOH_2026_START_MS) {
    return {
      year: 2026,
      theme: 'Far Above',
      scripture: 'Ephesians 2:6',
      dateRangeLabel: 'December 8 – 13, 2026',
      status: 'upcoming',
      targetMs: SHILOH_2026_START_MS,
    };
  }

  if (nowMs <= SHILOH_2026_END_MS) {
    const liveDay = Math.min(6, Math.max(1, Math.floor((nowMs - SHILOH_2026_START_MS) / MS_PER_DAY) + 1));
    return {
      year: 2026,
      theme: 'Far Above',
      scripture: 'Ephesians 2:6',
      dateRangeLabel: 'December 8 – 13, 2026',
      status: 'live',
      liveDay,
      targetMs: SHILOH_2026_END_MS,
    };
  }

  const currentYear = new Date(nowMs).getUTCFullYear();
  let window = getAnnualShilohWindow(currentYear);
  let targetYear = currentYear;
  if (nowMs > window.endMs) {
    targetYear = currentYear + 1;
    window = getAnnualShilohWindow(targetYear);
  }

  const isLive = nowMs >= window.startMs && nowMs <= window.endMs;
  return {
    year: targetYear,
    theme: 'Annual Prophetic Convocation',
    scripture: 'Obadiah 1:17',
    dateRangeLabel: window.label,
    status: isLive ? 'live' : 'upcoming',
    liveDay: isLive ? Math.min(6, Math.max(1, Math.floor((nowMs - window.startMs) / MS_PER_DAY) + 1)) : undefined,
    targetMs: isLive ? window.endMs : window.startMs,
  };
}

function calculateTimeLeft(targetMs: number, nowMs: number): TimeLeft {
  const diff = Math.max(0, targetMs - nowMs);
  return {
    days: Math.floor(diff / MS_PER_DAY),
    hours: Math.floor((diff / 3_600_000) % 24),
    minutes: Math.floor((diff / 60_000) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

interface CountdownTileProps {
  value: number;
  singular: string;
  plural: string;
  accentPulse?: boolean;
  delayIndex: number;
}

const CountdownTile: React.FC<CountdownTileProps> = ({
  value,
  singular,
  plural,
  accentPulse = false,
  delayIndex,
}) => {
  const formatted = String(value).padStart(2, '0');
  const label = value === 1 ? singular : plural;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.55, delay: delayIndex * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className={`relative group rounded-2xl bg-stone-900/80 backdrop-blur-xl border px-4 py-6 sm:px-6 sm:py-8 overflow-hidden shadow-2xl transition-colors duration-300 ${
        accentPulse
          ? 'border-nobel-gold/50 shadow-[0_0_32px_-8px_rgba(227,0,15,0.45)]'
          : 'border-white/10 hover:border-amber-400/40'
      }`}
    >
      {/* Top gradient highlight */}
      <div
        className={`absolute inset-x-0 top-0 h-[2px] ${
          accentPulse
            ? 'bg-gradient-to-r from-nobel-gold via-amber-400 to-nobel-gold'
            : 'bg-gradient-to-r from-transparent via-amber-400/60 to-transparent'
        }`}
      />

      {/* Subtle corner glow */}
      <div className="absolute -bottom-8 -right-8 w-24 h-24 rounded-full bg-nobel-gold/10 blur-2xl group-hover:bg-nobel-gold/20 transition-colors duration-500 pointer-events-none" />

      <div className="relative h-14 sm:h-16 md:h-20 flex items-center justify-center overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={formatted}
            initial={{ y: 22, opacity: 0, filter: 'blur(4px)' }}
            animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
            exit={{ y: -22, opacity: 0, filter: 'blur(4px)' }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="font-serif font-bold text-4xl sm:text-5xl md:text-6xl tracking-tight tabular-nums text-white drop-shadow-sm select-none"
          >
            {formatted}
          </motion.span>
        </AnimatePresence>
      </div>

      <span className="block text-[10px] sm:text-xs font-bold uppercase tracking-[0.22em] text-amber-300/90 mt-2">
        {label}
      </span>
    </motion.div>
  );
};

export const ShilohCountdown: React.FC = () => {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const schedule = getShilohSchedule(nowMs);
  const timeLeft = calculateTimeLeft(schedule.targetMs, nowMs);

  const units = [
    { value: timeLeft.days, singular: 'Day', plural: 'Days', accentPulse: false },
    { value: timeLeft.hours, singular: 'Hour', plural: 'Hours', accentPulse: false },
    { value: timeLeft.minutes, singular: 'Minute', plural: 'Minutes', accentPulse: false },
    { value: timeLeft.seconds, singular: 'Second', plural: 'Seconds', accentPulse: true },
  ];

  return (
    <section
      aria-label={`Shiloh ${schedule.year} Countdown`}
      className="relative py-20 md:py-28 bg-stone-950 text-white overflow-hidden"
    >
      {/* Subtle sanctuary backdrop image */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-20 scale-105 pointer-events-none"
        style={{ backgroundImage: "url('https://i.imgur.com/eTQSsLe.jpeg')" }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-stone-950/90 via-stone-950/75 to-stone-900 z-0 pointer-events-none" />

      {/* Animated ambient light orbs */}
      <motion.div
        animate={{ scale: [1, 1.14, 1], opacity: [0.22, 0.36, 0.22] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-24 left-1/4 w-[420px] h-[420px] rounded-full bg-nobel-gold/25 blur-[120px] pointer-events-none"
      />
      <motion.div
        animate={{ scale: [1.08, 0.96, 1.08], opacity: [0.18, 0.3, 0.18] }}
        transition={{ duration: 8.5, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -bottom-24 right-1/4 w-[420px] h-[420px] rounded-full bg-amber-500/20 blur-[120px] pointer-events-none"
      />

      <div className="relative z-10 container mx-auto px-6 max-w-5xl text-center">
        {/* Status Pill */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/5 border border-amber-400/30 backdrop-blur-md text-[11px] font-bold uppercase tracking-[0.18em] text-amber-300 mb-6"
        >
          {schedule.status === 'live' ? (
            <>
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-nobel-gold opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-nobel-gold" />
              </span>
              <Radio className="w-3.5 h-3.5 text-nobel-gold" />
              <span>Shiloh {schedule.year} Is Live · Day {schedule.liveDay}</span>
            </>
          ) : (
            <>
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-400" />
              </span>
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Countdown to Shiloh {schedule.year}</span>
            </>
          )}
        </motion.div>

        {/* Heading & Prophetic Theme */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.08 }}
        >
          <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-white mb-3">
            Shiloh{' '}
            <span className="gradient-text-gold italic font-normal">{schedule.year}</span>
          </h2>
          <p className="text-lg sm:text-xl md:text-2xl font-serif text-stone-200 mb-4">
            “{schedule.theme}”{' '}
            <span className="text-sm sm:text-base font-sans font-medium text-amber-300/90 align-middle ml-1">
              — {schedule.scripture}
            </span>
          </p>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs sm:text-sm text-stone-400 mb-10">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-nobel-gold" />
              {schedule.dateRangeLabel}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-nobel-gold" />
              WCI Simbock, Yaoundé &amp; Canaanland
            </span>
          </div>
        </motion.div>

        {/* Countdown Grid */}
        <div
          aria-live="off"
          className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-5 max-w-2xl mx-auto mb-10"
        >
          {units.map((unit, idx) => (
            <CountdownTile
              key={unit.plural}
              value={unit.value}
              singular={unit.singular}
              plural={unit.plural}
              accentPulse={unit.accentPulse}
              delayIndex={idx}
            />
          ))}
        </div>

        {/* Sub-label during live convocation */}
        {schedule.status === 'live' && (
          <p className="text-xs uppercase tracking-[0.2em] text-amber-300/80 mb-6 font-semibold">
            Time remaining until Grand Closing &amp; Mantle Impartation Service
          </p>
        )}

        {/* Call to Actions */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex flex-wrap items-center justify-center gap-3 sm:gap-4"
        >
          <Link to="/services" className="btn-primary text-xs uppercase tracking-widest">
            Join Us at WCI Simbock <ArrowRight size={14} />
          </Link>
          <a
            href="https://faithtabernacle.org.ng"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-white/20 bg-white/5 hover:bg-white/10 hover:border-amber-400/50 text-white text-xs font-semibold uppercase tracking-widest transition-all duration-200"
          >
            Shiloh Portal <ExternalLink size={13} />
          </a>
        </motion.div>
      </div>
    </section>
  );
};
