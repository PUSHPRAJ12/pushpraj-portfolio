"use client";

import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from "framer-motion";
import { PlaneTakeoff } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { JourneyMilestone } from "../lib/data";

interface FlightJourneyProps {
  milestones: JourneyMilestone[];
  sectionIndex?: string;
}

const WORLD_WIDTH = 520;
const WORLD_HEIGHT = 2680;
const VIEWPORT_HEIGHT = 760;

// Graceful top-to-bottom flight path through 7 waypoints into a straight vertical runway
const FLIGHT_PATH_D = [
  "M 260 60",
  "C 260 180, 260 215, 260 300",
  "C 260 420, 175 470, 185 595",
  "C 195 725, 345 785, 335 915",
  "C 325 1050, 180 1115, 195 1245",
  "C 210 1380, 345 1445, 330 1580",
  "C 315 1715, 185 1785, 200 1915",
  "C 212 2035, 260 2110, 260 2215",
  "L 260 2620",
].join(" ");

// Approximate coordinates for each of the 7 milestones & flanking beacon lights
const WAYPOINT_COORDS = [
  { x: 260, y: 260, labelX: 332 },
  { x: 185, y: 595, labelX: 265 },
  { x: 335, y: 915, labelX: 168 },
  { x: 195, y: 1245, labelX: 278 },
  { x: 330, y: 1580, labelX: 162 },
  { x: 200, y: 1915, labelX: 282 },
  { x: 260, y: 2405, labelX: 342 },
];

const BEACON_LIGHTS = [
  { x: 196, y: 150 },
  { x: 324, y: 150 },
  { x: 196, y: 270 },
  { x: 324, y: 270 },
  { x: 130, y: 485 },
  { x: 256, y: 485 },
  { x: 122, y: 675 },
  { x: 275, y: 725 },
  { x: 265, y: 840 },
  { x: 405, y: 920 },
  { x: 265, y: 1035 },
  { x: 128, y: 1170 },
  { x: 272, y: 1245 },
  { x: 145, y: 1390 },
  { x: 392, y: 1515 },
  { x: 258, y: 1625 },
  { x: 138, y: 1805 },
  { x: 278, y: 1885 },
  { x: 148, y: 2025 },
  { x: 188, y: 2225 },
  { x: 332, y: 2225 },
  { x: 188, y: 2345 },
  { x: 332, y: 2345 },
  { x: 188, y: 2465 },
  { x: 332, y: 2465 },
  { x: 188, y: 2585 },
  { x: 332, y: 2585 },
];

const RUNWAY_DASHES = [2250, 2310, 2370, 2430, 2490, 2550];

function JetAircraft() {
  return (
    <g className="jetCraft">
      {/* Grounded offset shadow */}
      <g transform="translate(-14, 16)" opacity="0.46">
        <path
          d="M 0 58 C 7 40, 9 18, 9 -8 L 9 -36 C 9 -48, 4 -58, 0 -62 C -4 -58, -9 -48, -9 -36 L -9 -8 C -9 18, -7 40, 0 58 Z"
          fill="#000000"
        />
        <path
          d="M -6 -2 L -74 -30 L -70 -39 L -6 -18 Z M 6 -2 L 74 -30 L 70 -39 L 6 -18 Z"
          fill="#000000"
        />
        <path
          d="M -5 -44 L -30 -58 L -28 -64 L -5 -55 Z M 5 -44 L 30 -58 L 28 -64 L 5 -55 Z"
          fill="#000000"
        />
      </g>

      {/* Engine exhaust plumes (above tail when flying downward) */}
      <ellipse cx="-16" cy="-58" rx="4.5" ry="18" fill="url(#exhaustGlow)" className="jetPlume" />
      <ellipse cx="16" cy="-58" rx="4.5" ry="18" fill="url(#exhaustGlow)" className="jetPlume" />

      {/* Swept main wings (pointing slightly aft, upward = tail) */}
      <path
        d="M -7 6 L -78 -26 L -74 -36 L -7 -16 Z"
        fill="url(#wingGradL)"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="0.8"
      />
      <path
        d="M 7 6 L 78 -26 L 74 -36 L 7 -16 Z"
        fill="url(#wingGradR)"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="0.8"
      />

      {/* Horizontal tail stabilizers */}
      <path
        d="M -5 -42 L -32 -57 L -29 -64 L -5 -54 Z"
        fill="url(#wingGradL)"
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="0.6"
      />
      <path
        d="M 5 -42 L 32 -57 L 29 -64 L 5 -54 Z"
        fill="url(#wingGradR)"
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="0.6"
      />

      {/* Twin rear turbofan engine nacelles */}
      <rect x="-22" y="-49" width="11" height="28" rx="5.5" fill="url(#nacelleGrad)" stroke="#1b1d20" strokeWidth="0.8" />
      <rect x="11" y="-49" width="11" height="28" rx="5.5" fill="url(#nacelleGrad)" stroke="#1b1d20" strokeWidth="0.8" />
      <ellipse cx="-16.5" cy="-22" rx="4.5" ry="2.2" fill="#181a1c" />
      <ellipse cx="16.5" cy="-22" rx="4.5" ry="2.2" fill="#181a1c" />

      {/* Main fuselage (nose at +Y pointing downward along path) */}
      <path
        d="M 0 62 C 8 44, 10.5 22, 10.5 -8 L 10.5 -36 C 10.5 -49, 5 -59, 0 -64 C -5 -59, -10.5 -49, -10.5 -36 L -10.5 -8 C -10.5 22, -8 44, 0 62 Z"
        fill="url(#fuselageGrad)"
        stroke="rgba(255,255,255,0.3)"
        strokeWidth="0.9"
      />

      {/* Dorsal spine / vertical tail fin */}
      <path d="M 0 -22 L 2.2 -64 L 0 -68 L -2.2 -64 Z" fill="#dcd8cc" />
      <line x1="0" y1="22" x2="0" y2="-62" stroke="rgba(16,18,20,0.22)" strokeWidth="1" />

      {/* Tinted cockpit windshield */}
      <path
        d="M -6.2 38 C -4 46, 4 46, 6.2 38 L 5 33 C 2.5 38, -2.5 38, -5 33 Z"
        fill="#101418"
      />
      <path
        d="M -3.5 41.5 C -1.8 43.2, 1.8 43.2, 3.5 41.5"
        stroke="rgba(201,255,63,0.45)"
        strokeWidth="1"
        strokeLinecap="round"
        fill="none"
      />

      {/* Wingtip navigation lights (Green starboard / Red port) */}
      <circle cx="-75" cy="-31" r="3.4" fill="#ff5454" className="navLightRed" />
      <circle cx="-75" cy="-31" r="7.5" fill="#ff5454" opacity="0.28" className="navLightRed" />
      <circle cx="75" cy="-31" r="3.4" fill="#4ade80" className="navLightGreen" />
      <circle cx="75" cy="-31" r="7.5" fill="#4ade80" opacity="0.28" className="navLightGreen" />

      {/* Center pulsing anti-collision beacon */}
      <circle cx="0" cy="-6" r="2.6" fill="#ff5454" className="beaconPulse" />
      <circle cx="0" cy="-6" r="6.8" fill="#ff7650" opacity="0.34" className="beaconPulse" />
    </g>
  );
}

export default function FlightJourney({
  milestones,
  sectionIndex = "04",
}: FlightJourneyProps) {
  const prefersReducedMotion = useReducedMotion();
  const trackRef = useRef<HTMLElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const activePathRef = useRef<SVGPathElement | null>(null);
  const worldGroupRef = useRef<SVGGElement | null>(null);
  const planeGroupRef = useRef<SVGGElement | null>(null);
  const progressBarRef = useRef<HTMLSpanElement | null>(null);
  const totalLenRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const latestProgressRef = useRef(0);

  const [activeIndex, setActiveIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 95,
    damping: 26,
    mass: 0.4,
  });

  const updateFlight = useCallback(
    (rawProgress: number) => {
      rafRef.current = null;
      const path = pathRef.current;
      const activePath = activePathRef.current;
      const worldGroup = worldGroupRef.current;
      const planeGroup = planeGroupRef.current;
      if (!path || !worldGroup || !planeGroup) return;

      const totalLen = totalLenRef.current || path.getTotalLength();
      totalLenRef.current = totalLen;

      const clamped = Math.min(Math.max(rawProgress, 0), 1);
      // Map 0..1 across path from y~260 (01) to y~2415 (07 runway)
      const minLen = totalLen * 0.075;
      const maxLen = totalLen * 0.94;
      const len = minLen + clamped * (maxLen - minLen);

      const pt = path.getPointAtLength(len);
      const ahead = path.getPointAtLength(Math.min(len + 14, totalLen));
      const behind = path.getPointAtLength(Math.max(len - 14, 0));

      const angleDeg =
        (Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180) / Math.PI - 90;

      // Center plane smoothly around vertical midpoint of SVG viewBox
      const targetCamY = VIEWPORT_HEIGHT * 0.5 - pt.y;
      const clampedCamY = Math.max(
        Math.min(targetCamY, 0),
        VIEWPORT_HEIGHT - WORLD_HEIGHT,
      );

      worldGroup.setAttribute("transform", `translate(0, ${clampedCamY.toFixed(2)})`);
      planeGroup.setAttribute(
        "transform",
        `translate(${pt.x.toFixed(2)}, ${pt.y.toFixed(2)}) rotate(${angleDeg.toFixed(2)})`,
      );

      if (activePath) {
        activePath.style.strokeDasharray = `${totalLen}`;
        activePath.style.strokeDashoffset = `${totalLen - len}`;
      }

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${Math.max(clamped, 0.04)})`;
      }

      const nextIndex = Math.min(
        milestones.length - 1,
        Math.max(0, Math.round(clamped * (milestones.length - 1))),
      );
      setActiveIndex((prev) => (prev === nextIndex ? prev : nextIndex));
    },
    [milestones.length],
  );

  const scheduleUpdate = useCallback(
    (progress: number) => {
      latestProgressRef.current = progress;
      if (rafRef.current !== null || prefersReducedMotion) return;
      rafRef.current = window.requestAnimationFrame(() =>
        updateFlight(latestProgressRef.current),
      );
    },
    [updateFlight, prefersReducedMotion],
  );

  useEffect(() => {
    if (prefersReducedMotion) return;
    if (pathRef.current) {
      totalLenRef.current = pathRef.current.getTotalLength();
    }
    updateFlight(0);
    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, [updateFlight, prefersReducedMotion]);

  useMotionValueEvent(smoothProgress, "change", (latest) => {
    scheduleUpdate(latest);
  });

  const jumpToMilestone = (index: number) => {
    const section = trackRef.current;
    if (!section) return;
    const sectionTop = section.getBoundingClientRect().top + window.scrollY;
    const scrollable = Math.max(1, section.offsetHeight - window.innerHeight);
    const ratio = milestones.length <= 1 ? 0 : index / (milestones.length - 1);
    window.scrollTo({
      top: sectionTop + scrollable * ratio,
      behavior: "smooth",
    });
  };

  const active = milestones[activeIndex];

  if (prefersReducedMotion) {
    return (
      <section className="journeyStatic sectionPad" id="journey">
        <div className="sectionLabel">
          <span>{sectionIndex}</span>
          <span>Flight path</span>
        </div>
        <h2 className="journeyHeading">
          From learning<br />
          <em>to takeoff.</em>
        </h2>
        <div className="journeyStaticList">
          {milestones.map((item) => (
            <article className="milestoneCard" key={item.number}>
              <div className="milestoneTop">
                <span className="milestoneNum">{item.number}</span>
                <span className="milestoneCat">{item.category}</span>
                <span className="milestonePeriod">{item.period}</span>
              </div>
              <h3>{item.title}</h3>
              <p className="milestoneOrg">{item.organization}</p>
              <p className="milestoneSummary">{item.summary}</p>
            </article>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section
      className="flightJourney"
      id="journey"
      ref={trackRef}
      style={{ height: `${milestones.length * 88}vh` }}
    >
      <div className="flightSticky">
        <div className="flightBackdropGrid" aria-hidden="true" />
        <div className="flightAmbientGlow" aria-hidden="true" />

        <div className="flightContainer">
          {/* LEFT: Heading + Active Milestone Card + Interactive Stepper */}
          <div className="flightLeft">
            <div className="sectionLabel">
              <span>{sectionIndex}</span>
              <span>Experience &amp; flight path</span>
            </div>

            <h2 className="journeyHeading">
              From learning<br />
              <em>to takeoff.</em>
            </h2>

            <div className="flightHudRow">
              <span className="flightHudBadge">
                <PlaneTakeoff size={13} />
                <span>{active.altitude}</span>
              </span>
              <span className="flightHudStep">
                {active.number} / 0{milestones.length}
              </span>
            </div>

            <div className="milestoneCardWrap">
              <AnimatePresence mode="wait">
                <motion.article
                  key={active.number}
                  className={`milestoneCard accent-${active.accent}`}
                  initial={{ opacity: 0, y: 22, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -18, scale: 0.98 }}
                  transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="milestoneTop">
                    <span className="milestoneNum">{active.number}</span>
                    <span className="milestoneCat">{active.category}</span>
                    <span className="milestonePeriod">{active.period}</span>
                  </div>

                  <h3>{active.title}</h3>
                  <p className="milestoneOrg">{active.organization}</p>
                  <p className="milestoneSummary">{active.summary}</p>

                  <div className="milestoneFoot">
                    <span className="milestoneMetric">{active.metric}</span>
                    {active.isRunway && (
                      <span className="runwayLiveChip">
                        <span className="accentDot" /> Final Takeoff
                      </span>
                    )}
                  </div>
                </motion.article>
              </AnimatePresence>
            </div>

            {/* Interactive Waypoint Dots */}
            <div className="flightStepper" role="tablist" aria-label="Journey milestones">
              {milestones.map((item, idx) => (
                <button
                  key={item.number}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeIndex}
                  aria-label={`Jump to milestone ${item.number}: ${item.title}`}
                  className={
                    idx === activeIndex
                      ? "stepDot active"
                      : idx < activeIndex
                        ? "stepDot passed"
                        : "stepDot"
                  }
                  onClick={() => jumpToMilestone(idx)}
                >
                  <span>{item.number}</span>
                </button>
              ))}
              <div className="flightProgressTrack" aria-hidden="true">
                <span ref={progressBarRef} className="flightProgressFill" />
              </div>
            </div>
          </div>

          {/* RIGHT: Cinematic SVG Flight Corridor & Aircraft */}
          <div className="flightRight" aria-hidden="true">
            <svg
              className="flightSvg"
              viewBox={`0 0 ${WORLD_WIDTH} ${VIEWPORT_HEIGHT}`}
              preserveAspectRatio="xMidYMid slice"
            >
              <defs>
                <linearGradient id="activeRouteGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ff7650" stopOpacity="0.9" />
                  <stop offset="60%" stopColor="#c9ff3f" stopOpacity="1" />
                  <stop offset="100%" stopColor="#f1efe8" stopOpacity="1" />
                </linearGradient>

                <linearGradient id="fuselageGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#d8d4c8" />
                  <stop offset="48%" stopColor="#faf9f4" />
                  <stop offset="100%" stopColor="#beb9aa" />
                </linearGradient>

                <linearGradient id="wingGradL" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#c8c4b8" />
                  <stop offset="100%" stopColor="#f5f3ec" />
                </linearGradient>

                <linearGradient id="wingGradR" x1="1" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#c8c4b8" />
                  <stop offset="100%" stopColor="#f5f3ec" />
                </linearGradient>

                <linearGradient id="nacelleGrad" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#8d8b83" />
                  <stop offset="50%" stopColor="#e8e5dc" />
                  <stop offset="100%" stopColor="#6f6d66" />
                </linearGradient>

                <radialGradient id="exhaustGlow" cx="50%" cy="65%" r="55%">
                  <stop offset="0%" stopColor="#c9ff3f" stopOpacity="0.85" />
                  <stop offset="45%" stopColor="#ff7650" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#ff7650" stopOpacity="0" />
                </radialGradient>

                <radialGradient id="beaconGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#f1efe8" stopOpacity="1" />
                  <stop offset="35%" stopColor="#c9ff3f" stopOpacity="0.55" />
                  <stop offset="100%" stopColor="#c9ff3f" stopOpacity="0" />
                </radialGradient>

                <filter id="routeGlow" x="-30%" y="-5%" width="160%" height="110%">
                  <feGaussianBlur stdDeviation="5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              <g ref={worldGroupRef}>
                {/* Subtle tactical runway deck at final milestone */}
                <rect
                  x="166"
                  y="2205"
                  width="188"
                  height="455"
                  rx="8"
                  fill="rgba(20, 22, 24, 0.78)"
                  stroke="rgba(241, 239, 232, 0.14)"
                  strokeWidth="1"
                />
                <line
                  x1="188"
                  y1="2210"
                  x2="188"
                  y2="2655"
                  stroke="rgba(201, 255, 63, 0.42)"
                  strokeWidth="2.5"
                />
                <line
                  x1="332"
                  y1="2210"
                  x2="332"
                  y2="2655"
                  stroke="rgba(201, 255, 63, 0.42)"
                  strokeWidth="2.5"
                />
                {RUNWAY_DASHES.map((dy) => (
                  <rect
                    key={dy}
                    x="257"
                    y={dy}
                    width="6"
                    height="32"
                    rx="2"
                    fill="rgba(241, 239, 232, 0.72)"
                  />
                ))}
                {/* Runway threshold stripes */}
                {[212, 226, 240, 274, 288, 302].map((tx) => (
                  <rect
                    key={tx}
                    x={tx}
                    y="2218"
                    width="6"
                    height="24"
                    rx="1"
                    fill="rgba(241, 239, 232, 0.4)"
                  />
                ))}

                {/* Ambient corridor beacon lights */}
                {BEACON_LIGHTS.map((b, i) => (
                  <g key={i}>
                    <circle cx={b.x} cy={b.y} r="13" fill="url(#beaconGlow)" opacity="0.48" />
                    <circle cx={b.x} cy={b.y} r="2.6" fill="#f7f5ee" />
                  </g>
                ))}

                {/* Base inactive track path */}
                <path
                  ref={pathRef}
                  d={FLIGHT_PATH_D}
                  fill="none"
                  stroke="rgba(241, 239, 232, 0.16)"
                  strokeWidth="5"
                  strokeLinecap="round"
                />

                {/* Illuminated active route trail drawn behind aircraft */}
                <path
                  ref={activePathRef}
                  d={FLIGHT_PATH_D}
                  fill="none"
                  stroke="url(#activeRouteGrad)"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  filter="url(#routeGlow)"
                />

                {/* Milestone checkpoint markers & giant numbers */}
                {milestones.map((item, idx) => {
                  const wp = WAYPOINT_COORDS[idx] ?? WAYPOINT_COORDS[WAYPOINT_COORDS.length - 1];
                  const isActive = idx === activeIndex;
                  const isPassed = idx < activeIndex;
                  return (
                    <g key={item.number}>
                      <circle
                        cx={wp.x}
                        cy={wp.y}
                        r={isActive ? 16 : 9}
                        fill={
                          isActive
                            ? "rgba(201, 255, 63, 0.2)"
                            : "rgba(241, 239, 232, 0.06)"
                        }
                        stroke={
                          isActive
                            ? "#c9ff3f"
                            : isPassed
                              ? "rgba(201, 255, 63, 0.6)"
                              : "rgba(241, 239, 232, 0.24)"
                        }
                        strokeWidth={isActive ? 2 : 1.2}
                      />
                      <text
                        x={wp.labelX}
                        y={wp.y + 18}
                        className={isActive ? "waypointNum active" : "waypointNum"}
                      >
                        {item.number}
                      </text>
                    </g>
                  );
                })}

                {/* Aircraft following exact path tangent */}
                <g ref={planeGroupRef}>
                  <JetAircraft />
                </g>
              </g>
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
