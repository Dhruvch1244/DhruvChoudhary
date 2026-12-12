import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { profile, education, projects, skillGroups, kaabo } from '../data/content';
import { caseStudies, getCaseStudy } from '../data/caseStudies';
import { NodeLine, Arrow } from '../components/Marks';
import Reveal from '../components/Reveal';
import Marquee from '../components/Marquee';
import GitHubStats from '../components/GitHubStats';
import KaaboLiveBadge from '../components/KaaboLiveBadge';
import GitHubActivity from '../components/GitHubActivity';
import GitHubHeatmap from '../components/GitHubHeatmap';
import RoastMe from '../components/RoastMe';
import { useWorld } from '../lib/worldContext';
import ProjectImg from '../components/ProjectImg';
import { projectCover } from '../data/projectMedia';
import WorldPage from '../worlds/WorldPage';
import HeroOrb from '../fx/HeroOrb';
import HoloCard from '../fx/HoloCard';
import Scramble from '../fx/Scramble';
import { hasWorldPage, FEATURED_SLUGS } from '../worlds/shared';

const FEATURED = FEATURED_SLUGS;
const CASE_STUDY_SLUGS = new Set(caseStudies.map((c) => c.slug));
const lyricOverlay = getCaseStudy('lyric-viewer')!;
const TICKER = skillGroups.flatMap((g) => g.items).filter((_, i) => i % 2 === 0).slice(0, 10);

function ConstellationHome() {
  const { world } = useWorld();
  const featured = FEATURED.map((slug) => projects.find((p) => p.slug === slug)!).filter(Boolean);
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, -60]);
  const heroOpacity = useTransform(scrollYProgress, [0, 1], [1, 0.2]);
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 0.88]);

  return (
    <>
      <motion.section className="hero hero--orb" ref={heroRef} style={{ y: heroY, opacity: heroOpacity, scale: heroScale }}>
        <motion.div
          className="hero__orb"
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        >
          <HeroOrb />
          <span className="hero__orb-hint" aria-hidden="true">
            drag to spin
          </span>
        </motion.div>
        <motion.p
          key={world.id}
          className="eyebrow"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {world.id === 'constellation' ? `${profile.role} — Fidelity Investments` : world.eyebrow}
        </motion.p>
        <motion.h1
          className="hero__title"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="stroke-text">Hi, I'm</span> <span className="hero__name gradient-text">Dhruv</span>
          <NodeLine className="hero__squiggle" />
        </motion.h1>
        <motion.p
          className="hero__tagline"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
        >
          {profile.tagline}
        </motion.p>
        <motion.div
          key={`motto-${world.id}`}
          className="hero__world"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.35 }}
        >
          <p className="hero__motto">{world.motto}</p>
          <button
            type="button"
            className="hero__status"
            onClick={() => window.dispatchEvent(new Event('open-world-switcher'))}
            title="Change world"
          >
            <span className="hero__status-dot" aria-hidden="true" />
            {world.status}
            <span className="hero__status-hint">· switch world</span>
          </button>
        </motion.div>
        <motion.div
          className="hero__actions"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.4 }}
        >
          <a href="/resume.pdf" target="_blank" rel="noreferrer" className="btn-outline">
            Résumé <Arrow className="text-link__arrow" />
          </a>
          <Link to="/contact" className="text-link hero__contact-link">
            Get in touch
          </Link>
        </motion.div>
      </motion.section>

      <Marquee items={TICKER} />

      <Reveal className="about">
        <div className="about__header">
          <img src="/img/avatar.jpg" alt="Dhruv Choudhary" className="about__photo" />
          <p className="about__text">{profile.summary}</p>
        </div>

        <dl className="facts">
          <div className="facts__item">
            <dt>Based in</dt>
            <dd>{profile.location}</dd>
          </div>
          <div className="facts__item">
            <dt>Currently</dt>
            <dd>Software Engineer</dd>
          </div>
          <div className="facts__item">
            <dt>Education</dt>
            <dd>
              {education.school}
              <br />
              <span className="facts__sub">{education.period}</span>
            </dd>
          </div>
        </dl>

        <GitHubStats />
        <RoastMe />
      </Reveal>

      <section className="products">
        <Reveal>
          <p className="eyebrow">Try them yourself</p>
          <h2 className="section-title">
            <Scramble text="Live products, not demos" />
          </h2>
        </Reveal>
        <div className="products__grid">
          <Reveal className="products__card products__card--holo" delay={0.05}>
            <HoloCard>
              <div className="products__inner">
                <h3 className="products__name">{kaabo.name}</h3>
                <p className="products__tagline">{kaabo.tagline}</p>
                <div className="products__actions">
                  <a href={kaabo.liveUrl} target="_blank" rel="noreferrer" className="btn-outline">
                    Play now <Arrow className="text-link__arrow" />
                  </a>
                  <Link to="/kaabo" className="text-link">
                    How it works
                  </Link>
                </div>
                <KaaboLiveBadge />
            </div>
            </HoloCard>
          </Reveal>

          <Reveal className="products__card products__card--holo" delay={0.1}>
            <HoloCard>
              <div className="products__inner">
                <h3 className="products__name">{lyricOverlay.name}</h3>
                <p className="products__tagline">{lyricOverlay.tagline}</p>
                <div className="products__actions">
                  <a href={lyricOverlay.liveUrl} target="_blank" rel="noreferrer" className="btn-outline">
                    Get it <Arrow className="text-link__arrow" />
                  </a>
                  <a href={lyricOverlay.demoUrl} target="_blank" rel="noreferrer" className="text-link">
                    Try the browser demo
                  </a>
                </div>
            </div>
            </HoloCard>
          </Reveal>
        </div>
      </section>

      <section className="selected-work">
        <Reveal>
          <h2 className="section-title">
            <Scramble text="Selected work" />
          </h2>
        </Reveal>
        <div className="work-list">
          {featured.map((p, i) => {
            const isKaabo = p.slug === 'kaabo';
            const isCaseStudy = CASE_STUDY_SLUGS.has(p.slug);
            const internalTo = isKaabo ? '/kaabo' : isCaseStudy ? `/projects/${p.slug}` : null;
            const cover = projectCover(p.slug);
            const content = (
              <>
                {cover && (
                  <span className="work-list__thumb">
                    <ProjectImg img={cover} sizes="160px" />
                  </span>
                )}
                <span className="work-list__num">0{i + 1}</span>
                <span className="work-list__name">{p.name}</span>
                <span className="work-list__tagline">{p.tagline}</span>
                <Arrow className="work-list__arrow" />
              </>
            );
            return (
              <Reveal key={p.slug} delay={i * 0.08} y={20} className="work-list__row">
                {internalTo ? (
                  <Link to={internalTo} className="work-list__link">
                    {content}
                  </Link>
                ) : (
                  <a href={p.github ?? '/projects'} target="_blank" rel="noreferrer" className="work-list__link">
                    {content}
                  </a>
                )}
              </Reveal>
            );
          })}
        </div>
        <Reveal>
          <Link to="/projects" className="text-link">
            View all projects <Arrow className="text-link__arrow" />
          </Link>
        </Reveal>
      </section>

      <section className="elsewhere">
        <Reveal>
          <p className="eyebrow">Off the clock</p>
          <h2 className="section-title">
            <Scramble text="Elsewhere" />
          </h2>
        </Reveal>
        <div className="elsewhere__grid">
          <Reveal className="elsewhere__col" delay={0.05}>
            <GitHubHeatmap />
            <GitHubActivity />
          </Reveal>
          <Reveal className="elsewhere__col elsewhere__social" delay={0.1}>
            <a href={profile.linkedin} target="_blank" rel="noreferrer" className="elsewhere__social-link">
              <span>LinkedIn</span>
              <span className="elsewhere__social-sub">{profile.linkedinHandle}</span>
            </a>
            <a href={profile.twitter} target="_blank" rel="noreferrer" className="elsewhere__social-link">
              <span>X / Twitter</span>
              <span className="elsewhere__social-sub">{profile.twitterHandle}</span>
            </a>
            <a href={profile.instagram} target="_blank" rel="noreferrer" className="elsewhere__social-link">
              <span>Instagram</span>
              <span className="elsewhere__social-sub">{profile.instagramHandle}</span>
            </a>
          </Reveal>
        </div>
      </section>

      <Reveal className="guess-cta">
        <p className="guess-cta__text">Think you know me? Ten quick questions.</p>
        <Link to="/guess" className="text-link">
          Guess Dhruv's favorite things <Arrow className="text-link__arrow" />
        </Link>
      </Reveal>
    </>
  );
}

/** Each world presents this page its own way; Constellation keeps the original. */
export default function Home() {
  const { world } = useWorld();
  return hasWorldPage(world.id) ? <WorldPage world={world.id} page="home" /> : <ConstellationHome />;
}
