"use client";

import dynamic from "next/dynamic";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from "framer-motion";
import {
  ArrowDownRight,
  ArrowUpRight,
  Award,
  Briefcase,
  Check,
  Code2,
  Copy,
  Cpu,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Menu,
  MoveDownRight,
  Phone,
  Sparkles,
  Terminal,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import {
  certifications,
  education,
  experience,
  journeyMilestones,
  profile,
  projects,
  skillGroups,
  socials,
  softSkills,
} from "../lib/data";
import FlightJourney from "./FlightJourney";
import PixelPortrait from "./PixelPortrait";
import ProjectMockup from "./ProjectMockup";

const OrbScene = dynamic(() => import("./OrbScene"), {
  ssr: false,
  loading: () => <div className="orbFallback" aria-hidden="true" />,
});

const navLinks = [
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Journey", href: "#journey" },
  { label: "Contact", href: "#contact" },
];

const revealEase: [number, number, number, number] = [0.22, 1, 0.36, 1];

const certIcons = [Code2, Cpu, Award];

function LoadingScreen() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timeout = window.setTimeout(() => setVisible(false), 650);
    return () => window.clearTimeout(timeout);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="loadingScreen"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.4, ease: "easeInOut" } }}
          aria-live="polite"
          aria-label="Loading portfolio"
        >
          <span className="loadingName">
            Pushpraj <em>Singour</em>
          </span>
          <div className="loadingRule" />
          <div className="loadingIndex">MERN · DSA · INDORE</div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return <motion.div className="scrollProgress" style={{ scaleX }} aria-hidden="true" />;
}

function SectionLabel({ index, children }: { index: string; children: React.ReactNode }) {
  return (
    <div className="sectionLabel">
      <span>{index}</span>
      <span>{children}</span>
    </div>
  );
}

function ArrowLink({
  href,
  children,
  external = false,
}: {
  href: string;
  children: React.ReactNode;
  external?: boolean;
}) {
  return (
    <a
      className="arrowLink"
      href={href}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
    >
      <span>{children}</span>
      {external ? <ArrowUpRight size={15} /> : <ArrowDownRight size={15} />}
    </a>
  );
}

function CopyEmailButton({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <button
      type="button"
      className="copyButton"
      onClick={handleCopy}
      aria-label="Copy email address"
    >
      {copied ? <Check size={14} /> : <Copy size={14} />}
      <span>{copied ? "Copied" : "Copy"}</span>
    </button>
  );
}

export default function Portfolio() {
  const heroRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) return;

    const lenis = new Lenis({ smoothWheel: true, lerp: 0.085 });
    let frameId = 0;

    const raf = (time: number) => {
      lenis.raf(time);
      frameId = window.requestAnimationFrame(raf);
    };
    frameId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(frameId);
      lenis.destroy();
    };
  }, [prefersReducedMotion]);

  const closeMenu = () => setMenuOpen(false);

  const revealProps = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 28 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.16 },
        transition: { duration: 0.65, ease: revealEase },
      };

  return (
    <>
      <LoadingScreen />
      <ScrollProgress />

      <header className={scrolled ? "siteHeader scrolled" : "siteHeader"}>
        <a className="headerMeta" href="#home" aria-label="Back to top">
          <span className="brandDot" />
          <strong>Pushpraj Singour</strong>
        </a>

        <nav className="desktopNav" aria-label="Main navigation">
          {navLinks.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>

        <a className="headerTalk" href="#contact">
          Let&apos;s talk <ArrowUpRight size={14} />
        </a>

        <button
          className="menuButton"
          type="button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={18} /> : <Menu size={18} />}
          <span>{menuOpen ? "Close" : "Menu"}</span>
        </button>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            className="mobileNav"
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.25 }}
            aria-label="Mobile navigation"
          >
            {navLinks.map((link, index) => (
              <motion.a
                key={link.href}
                href={link.href}
                onClick={closeMenu}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <span>0{index + 1}</span>
                {link.label}
              </motion.a>
            ))}
            <div className="mobileNavMeta">
              <a href={profile.emailHref}>{profile.email}</a>
              <a href={profile.phoneHref}>{profile.phone}</a>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>

      <main>
        {/* HERO */}
        <section className="hero sectionPad" id="home" ref={heroRef}>
          <div className="heroGlow heroGlowOne" aria-hidden="true" />
          <div className="heroGlow heroGlowTwo" aria-hidden="true" />

          <div className="heroGrid">
            <motion.div
              className="heroTextCol"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.35, ease: revealEase }}
            >
              <div className="heroBadge">
                <span className="accentDot" />
                <span>Open to Internships &amp; Software Roles</span>
              </div>

              <h1 className="heroTitle" aria-label={profile.name}>
                <span>{profile.firstName}</span>
                <em>{profile.lastName}</em>
              </h1>

              <p className="heroRole">{profile.role}</p>
              <p className="heroIntro">{profile.heroBlurb}</p>

              <div className="heroActions">
                <a className="heroPill primary" href="#projects">
                  Explore projects <ArrowDownRight size={16} />
                </a>
                <a className="heroPill secondary" href="#contact">
                  Get in touch <ArrowUpRight size={16} />
                </a>
              </div>

              <div className="heroSocialRow">
                <a href={socials.github} target="_blank" rel="noreferrer" aria-label="GitHub">
                  <Github size={16} />
                  <span>GitHub</span>
                </a>
                <a href={socials.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
                  <Linkedin size={16} />
                  <span>LinkedIn</span>
                </a>
                <a href={profile.emailHref} aria-label="Email">
                  <Mail size={16} />
                  <span>Email</span>
                </a>
              </div>
            </motion.div>

            <motion.div
              className="heroVisualCol"
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.85, delay: 0.42, ease: revealEase }}
            >
              <div className="heroAmbient">
                <OrbScene />
              </div>

              <PixelPortrait
                src={profile.portrait}
                alt={`Portrait of ${profile.name}`}
                targetRef={heroRef}
              />

              <p className="portraitHint">
                <Sparkles size={12} />
                Hover to warp · Scroll to shatter
              </p>
            </motion.div>
          </div>

          <motion.div
            className="heroBottomBar"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.65, ease: revealEase }}
          >
            <div className="heroStats">
              {profile.stats.map((stat) => (
                <div className="heroStat" key={stat.label}>
                  <strong>{stat.value}</strong>
                  <span>{stat.label}</span>
                </div>
              ))}
            </div>

            <a href="#about" className="heroScrollCue">
              <span className="scrollMark" />
              <span>Scroll down</span>
              <MoveDownRight size={15} />
            </a>
          </motion.div>
        </section>

        {/* ABOUT */}
        <section className="about sectionPad" id="about">
          <SectionLabel index="01">Profile summary</SectionLabel>

          <motion.div className="aboutGrid" {...revealProps}>
            <div className="aboutLeadWrap">
              <h2 className="aboutLead">
                Building clean <em>web apps</em> &amp; solving real problems.
              </h2>
              <div className="aboutLocationChip">
                <MapPin size={14} />
                <span>{profile.location}</span>
              </div>
            </div>

            <div className="aboutBody">
              <p className="aboutSummary">{profile.summary}</p>

              <div className="aboutHighlights">
                <div className="highlightCard">
                  <Terminal size={18} />
                  <h3>MERN Stack</h3>
                  <p>End-to-end apps with MongoDB, Express.js, React.js &amp; Node.js.</p>
                </div>
                <div className="highlightCard">
                  <Code2 size={18} />
                  <h3>DSA in C / C++</h3>
                  <p>Strong computer science fundamentals and structured problem solving.</p>
                </div>
              </div>

              <div className="aboutLinks">
                <ArrowLink href="#projects">View my projects</ArrowLink>
                <ArrowLink href={socials.github} external>
                  GitHub profile
                </ArrowLink>
              </div>
            </div>
          </motion.div>
        </section>

        {/* SKILLS */}
        <section className="skills sectionPad" id="skills">
          <SectionLabel index="02">Technical &amp; soft skills</SectionLabel>

          <motion.div className="sectionHeaderRow" {...revealProps}>
            <h2>
              Core stack &amp;<br />
              <em>capabilities.</em>
            </h2>
            <p>
              Organized across languages, full-stack web development, databases, developer tools,
              and collaborative strengths.
            </p>
          </motion.div>

          <div className="skillsBento">
            {skillGroups.map((group, idx) => (
              <motion.div
                key={group.category}
                className={`skillCard accent-${group.accent}`}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, delay: idx * 0.06, ease: revealEase }}
              >
                <div className="skillCardTop">
                  <span className="monoIndex">{group.index}</span>
                  <h3>{group.category}</h3>
                </div>
                <div className="skillPills">
                  {group.items.map((item) => (
                    <span className="skillPill" key={item}>
                      {item}
                    </span>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div className="softSkillsWrap" {...revealProps}>
            <span className="monoLabel">Soft Skills</span>
            <div className="softSkillsRow">
              {softSkills.map((skill) => (
                <span className="softSkillChip" key={skill}>
                  <span className="chipDot" />
                  {skill}
                </span>
              ))}
            </div>
          </motion.div>
        </section>

        {/* PROJECTS */}
        <section className="projects sectionPad" id="projects">
          <SectionLabel index="03">Projects</SectionLabel>

          <motion.div className="sectionHeaderRow" {...revealProps}>
            <h2>
              Selected<br />
              <em>work.</em>
            </h2>
            <p>
              Practical full-stack MERN applications crafted with responsive UI and clean backend
              architecture.
            </p>
          </motion.div>

          <div className="projectList">
            {projects.map((project, idx) => (
              <motion.article
                key={project.number}
                className={`projectCard project-${project.accent}`}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 34 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.14 }}
                transition={{ duration: 0.65, delay: idx * 0.08, ease: revealEase }}
              >
                <div className="projectVisual">
                  <span className="projectCornerIndex">{project.number}</span>
                  <ProjectMockup type={project.mockup} shortTitle={project.shortTitle} />
                </div>

                <div className="projectInfo">
                  <div>
                    <div className="projectMetaTop">
                      <span className="projectEyebrow">{project.eyebrow}</span>
                      <span className={`statusBadge status-${project.accent}`}>
                        {project.status}
                      </span>
                    </div>

                    <h3>{project.title}</h3>
                    <p className="projectDescription">{project.description}</p>

                    <ul className="projectBullets">
                      {project.highlights.map((bullet) => (
                        <li key={bullet}>{bullet}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="projectBottom">
                    <div className="projectStack">
                      {project.stack.map((tech) => (
                        <span key={tech}>{tech}</span>
                      ))}
                    </div>

                    <div className="projectActions">
                      {project.href && (
                        <ArrowLink href={project.href} external>
                          {project.hrefLabel ?? "Live demo"}
                        </ArrowLink>
                      )}
                      {project.repoHref && (
                        <ArrowLink href={project.repoHref} external>
                          GitHub
                        </ArrowLink>
                      )}
                    </div>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </section>

        {/* FLIGHT JOURNEY */}
        <FlightJourney milestones={journeyMilestones} sectionIndex="04" />

        {/* EXPERIENCE */}
        <section className="experienceSection sectionPad" id="experience">
          <SectionLabel index="05">Experience</SectionLabel>

          <div className="experienceGrid">
            <motion.div className="educationIntro" {...revealProps}>
              <h2>
                Real-world<br />
                <em>experience.</em>
              </h2>
              <p>
                Hands-on full-stack software development internship building production web
                features.
              </p>
            </motion.div>

            <div className="experienceList">
              {experience.map((item) => (
                <motion.article
                  key={item.company}
                  className="experienceCard"
                  {...revealProps}
                >
                  <div className="expTop">
                    <div className="expIconWrap">
                      <Briefcase size={18} />
                    </div>
                    <span className="expPeriod">{item.exactDates}</span>
                    <span className="statusBadge status-lime">{item.status}</span>
                  </div>

                  <h3>{item.role}</h3>
                  <p className="expCompany">{item.company}</p>
                  <p className="expDesc">{item.description}</p>

                  <div className="expStack">
                    {item.stack.map((tech) => (
                      <span key={tech}>{tech}</span>
                    ))}
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        {/* EDUCATION */}
        <section className="education sectionPad" id="education">
          <SectionLabel index="06">Education</SectionLabel>

          <div className="educationGrid">
            <motion.div className="educationIntro" {...revealProps}>
              <h2>
                Academic<br />
                <em>journey.</em>
              </h2>
              <p>
                Consistent foundation in Computer Science, core programming, and mathematics.
              </p>
            </motion.div>

            <div className="educationTimeline">
              {education.map((item, idx) => (
                <motion.div
                  key={item.degree}
                  className={item.current ? "eduItem current" : "eduItem"}
                  initial={prefersReducedMotion ? false : { opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.55, delay: idx * 0.08, ease: revealEase }}
                >
                  <div className="eduMarker" aria-hidden="true">
                    <GraduationCap size={16} />
                  </div>
                  <div className="eduContent">
                    <div className="eduMeta">
                      <span className="monoPeriod">{item.period}</span>
                      <span className="eduScore">{item.score}</span>
                    </div>
                    <h3>{item.degree}</h3>
                    <p>
                      {item.institution}, {item.location}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CERTIFICATIONS */}
        <section className="certifications sectionPad" id="certifications">
          <SectionLabel index="07">Certifications</SectionLabel>

          <motion.div className="sectionHeaderRow" {...revealProps}>
            <h2>
              Verified<br />
              <em>learning.</em>
            </h2>
            <p>
              Hands-on coursework strengthening core languages and Data Structures &amp; Algorithms.
            </p>
          </motion.div>

          <div className="certGrid">
            {certifications.map((cert, idx) => {
              const Icon = certIcons[idx % certIcons.length];
              return (
                <motion.article
                  key={cert.title}
                  className="certCard"
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.55, delay: idx * 0.07, ease: revealEase }}
                >
                  <div className="certCardTop">
                    <span className="certIcon">
                      <Icon size={18} />
                    </span>
                    <span className="certIssuer">{cert.issuer}</span>
                  </div>
                  <h3>{cert.title}</h3>
                  <div className="certCardFoot">
                    <span className="monoIndex">{cert.index}</span>
                    <span>{cert.tag}</span>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </section>

        {/* CONTACT */}
        <section className="contact sectionPad" id="contact">
          <SectionLabel index="08">Get in touch</SectionLabel>

          <motion.div className="contactGrid" {...revealProps}>
            <div className="contactHeading">
              <p className="eyebrow">Open for opportunities &amp; collaborations</p>
              <h2>
                Let&apos;s build<br />
                <em>something great.</em>
              </h2>
              <p className="contactSub">
                Reach out for software development internships, full-stack projects, or technical
                conversations.
              </p>
            </div>

            <div className="contactPanel">
              <div className="contactRow">
                <span className="contactRowIcon">
                  <Mail size={16} />
                </span>
                <div className="contactRowBody">
                  <span className="monoLabel">Email</span>
                  <a href={profile.emailHref}>{profile.email}</a>
                </div>
                <CopyEmailButton email={profile.email} />
              </div>

              <div className="contactRow">
                <span className="contactRowIcon">
                  <Phone size={16} />
                </span>
                <div className="contactRowBody">
                  <span className="monoLabel">Phone</span>
                  <a href={profile.phoneHref}>{profile.phone}</a>
                </div>
              </div>

              <div className="contactRow">
                <span className="contactRowIcon">
                  <MapPin size={16} />
                </span>
                <div className="contactRowBody">
                  <span className="monoLabel">Location</span>
                  <span>{profile.location}</span>
                </div>
              </div>

              <div className="contactSocials">
                <ArrowLink href={socials.github} external>
                  GitHub
                </ArrowLink>
                <ArrowLink href={socials.linkedin} external>
                  LinkedIn
                </ArrowLink>
              </div>
            </div>
          </motion.div>

          <footer className="contactFooter">
            <span>{profile.name}</span>
            <span>{profile.location} · 2026</span>
            <a href="#home">
              Back to top <ArrowUpRight size={14} />
            </a>
          </footer>
        </section>
      </main>
    </>
  );
}
