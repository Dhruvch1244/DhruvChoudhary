export type CaseStudy = {
  slug: string;
  name: string;
  tagline: string;
  role: string;
  summary: string;
  problem: string;
  approach: string[];
  stack: string[];
  outcomes: string[];
  github?: string;
  liveUrl?: string;
  demoUrl?: string;
  researchLink?: string;
  spotifyPlaylist?: boolean;
  vinylDemo?: boolean;
  research?: {
    title: string;
    venue: string;
    note: string;
    href?: string;
  };
};

export const caseStudies: CaseStudy[] = [
  {
    slug: 'selecta',
    name: 'Selecta',
    tagline: 'A local AI DJ: describe the set, it builds and performs it from your own library.',
    role: 'Solo developer -- audio engine, analysis core, set planner, and UI',
    summary:
      'Type what you want -- "crazy DnB", "friends are coming, Bollywood", "Seedhe Maut hip hop" -- and Selecta picks, orders and performs a set from the music already on your machine: beatmatched, phrase-aware transitions, effects with a reason behind every one, keylock, and lyrics synced to what is actually playing.',
    problem:
      "Auto-mix features shuffle and crossfade; they don't plan. A real DJ set has an arc -- key and tempo that move on purpose, energy that builds and releases, transitions that land on phrase boundaries -- and the effects are decisions, not decoration. The goal was software that makes those decisions the way a DJ would, locally, from your own library.",
    approach: [
      'Set planner: prompt -> intent -> track selection -> beam-search ordering over key, tempo and an energy arc -> phrase-aligned cue points. A conductor then performs blends, bass swaps, double drops, filter mixes, echo-outs, slams, backspins, rewinds and loop rolls on phrase boundaries.',
      'FX director with intent, not dice: tension and release over sections and lyrics -- builds into drops, hits on the one, throws into breakdowns -- plus a live FX pad.',
      'Optional AI curation through the Claude CLI: intent refinement, vetting tracks by real song knowledge (bangers vs ballads), running order and DJ moments. The rules engine works without it.',
      'Audio plays in the webview (Web Audio: one sample-accurate clock, AudioWorklets) while Rust does the heavy offline work -- decode, analysis, stems via Demucs, keylock via a WASM time-stretcher rendered per track.',
      'Physical separation enforced by CI: the Rust core cannot import Tauri (it builds on a runner with no webkit), the audio engine cannot import React, and every background job goes through one scheduler with priorities and cancellation.',
      'UI built on dsgn components in its "Studio" voice -- an FL-Studio-inspired dark/light design system documented in its own DESIGN.md.',
    ],
    stack: ['Rust', 'Tauri 2', 'React', 'TypeScript', 'Web Audio', 'SQLite', 'Demucs', 'Claude CLI'],
    outcomes: [
      'A prompt becomes a planned, beatmatched set performed end to end -- selection, ordering, transitions and FX.',
      'Stems, vocal kills, acapella builds and mashups with a vocal-clash guard; keylock so tempo changes keep the key.',
      'Shipped feature by feature through a public roadmap: one branch and one pull request per milestone, on a protected main.',
    ],
    github: 'https://github.com/Dhruvch1244/Selecta',
  },
  {
    slug: 'visual-scraper',
    name: 'Visual Scraper',
    tagline: 'Scrape a messy slice of the web and turn it into a globe you can act on.',
    role: 'Solo developer -- scrapers, geocoding, scoring, map style, extension and UI',
    summary:
      'Lens 01 is Job Mapper: every open role from 40 company boards plus three remote-job feeds -- about 9,000 jobs in 300 cities -- mapped on a neon 3D globe and scored against my resume. Each role gets a Claude-written application kit, and a tracker keeps the history of every application.',
    problem:
      'Job hunting is forty career pages in forty tabs, each with its own location format, and no way to see where the roles actually are or which ones fit. The goal was one pipeline -- scrape, normalise, geocode, score, draw -- that ends in something you can act on, from orbit down to the office building.',
    approach: [
      'Scrapers for the Greenhouse, Lever and Ashby public board APIs plus Remotive, RemoteOK and Arbeitnow, all behind one scheduler that dedupes by key and paces each host -- no fetch loops in route handlers.',
      'Location parsing as pure, unit-tested TypeScript: "Bengaluru-VTP", "Bangalore, Karnataka", a US state that is not a city, and placeholder strings. Cities are geocoded once and cached in SQLite.',
      'A custom neon MapLibre style over OpenStreetMap vector tiles: globe projection, glowing roads by class, 3D buildings coloured by height, hex columns per city and great-circle arcs to the best matches. Real office pins come from OpenStreetMap, never guessed.',
      'A local score (skills, role, seniority, location, freshness) for every job instantly, and a deep match plus a full application kit from the local Claude CLI with every tool disabled -- no API key.',
      "A Chrome extension that fills Greenhouse, Lever and Ashby forms, including react-select dropdowns driven from the page's own world, and never submits.",
      'Tracker stages are an append-only event log, so every application keeps its full timeline and funnel stats.',
    ],
    stack: ['TypeScript', 'React', 'MapLibre GL', 'Hono', 'SQLite', 'Chrome extension', 'Claude CLI'],
    outcomes: [
      'About 9,000 live roles in 300 cities on one globe, re-scraped in the background without blocking the UI.',
      'A virtualized list keeps 10k rows smooth on a phone; the app installs as a PWA over Tailscale.',
      'From a posting to a tailored cover letter, resume bullets and a filled-in form in a couple of taps.',
    ],
    github: 'https://github.com/Dhruvch1244/visual-Scraper',
  },
  {
    slug: 'consolidator',
    name: 'The Consolidator',
    tagline: 'Every AI release, agent, benchmark and breakout repo, merged into stacks by Claude.',
    role: 'Solo developer -- ingestion, Claude pipeline, WebGL scenes, CLI and publishing',
    summary:
      'A radar for the AI world that runs on my laptop. It reads 26 sources, has Claude merge one launch seen on OpenRouter, Hugging Face, HN and the lab blog into one stack, and publishes a public, read-only copy to Vercel every day. A Skill Forge grades, splits, fixes and merges agent skill files.',
    problem:
      'A model, an agent framework or an MCP server ships every few hours, and the same launch shows up in five places with five names. Keeping up meant reading all of them. The goal was one daily brief that merges the duplicates, knows what is already installed, and says what is worth trying.',
    approach: [
      'Ingestion from 26 keyless sources -- Hacker News, the MCP Registry, npm, Hugging Face, OpenRouter, GitHub trending, lab blogs -- through one deduping scheduler, with per-source health recorded.',
      'All AI through the local Claude Code CLI, serialised and metered with an API-equivalent cost per call. Every JSON reply goes through a sanitiser before anything is rendered.',
      'Picks that read the laptop first (installed skills, MCP servers, plugins, projects), and installs restricted to an allow-list: plain npx/uvx MCP adds or copying SKILL.md folders, each shown and confirmed.',
      'WebGL throughout: a particle globe hero with bloom, a raw-WebGL nebula backdrop whose hue follows scroll, holo tilt cards, a CSS-3D radar table and a three.js skill galaxy -- each with a reduced-motion path.',
      'A daily publish: build a static read-only variant, export only public data, render 1200x630 share cards with headless Chrome, deploy with the Vercel CLI.',
    ],
    stack: ['TypeScript', 'React', 'three.js', 'WebGL', 'Hono', 'SQLite', 'Claude CLI', 'Vercel'],
    outcomes: [
      'One brief a day instead of 26 tabs, with time travel across every brief ever built and a morning push notification.',
      'The Skill Forge CLI ships on npm as @dhruvchoudhary/consolidate: one file, no dependencies.',
      'Benchmarks read from the live leaderboards with a cited source for every number.',
    ],
    github: 'https://github.com/Dhruvch1244/The-Consolidator',
  },
  {
    slug: 'dsgn',
    name: 'dsgn',
    tagline: 'A cross-AI design philosophy, made usable -- and copy-owned, not installed.',
    role: 'Solo creator -- philosophy, component registry, CLI, and site',
    summary:
      'A design philosophy any AI coding tool can read (Claude, GPT, Gemini, Copilot, Cursor), paired with a real Radix/Tailwind/CVA component registry and a CLI that copies component source straight into your project -- you own the file the moment it lands, same instinct as shadcn/ui. Published to npm as @dhruvchoudhary/dsgn.',
    problem:
      "AI coding assistants generate UI fast, but with no grounded design philosophy to draw from it tends toward the same generic look -- and every tool has its own incompatible rules format, so a philosophy written for one doesn't transfer to another. Component libraries have the opposite problem: they either lock a project into a runtime dependency, or don't survive being copy-pasted out of context.",
    approach: [
      'philosophy/ -- a portable design-philosophy document (AGENTS.md) any AI tool can read. Every rule was extracted from a decision that actually shipped in one of three real apps, cited by name, so the philosophy stays falsifiable instead of aspirational.',
      "packages/registry -- 56 components plus 10 composed recipes, built on Radix UI primitives, Tailwind, and CVA. Copy-don't-depend by design: nothing in a consuming project imports from this package at runtime.",
      "packages/cli (@dhruvchoudhary/dsgn on npm) -- `dsgn add button card` copies real component source into the caller's own tree and installs its npm deps. Never overwrites an existing file unless `--overwrite` is passed; ships diff/update for tracking upstream changes, a `doctor` health-check, and VS Code snippets.",
      "dsgn skill -- installs the philosophy + registry as the native rules format for six different tools: Claude Code's multi-file Agent Skill, Cursor's auto-attaching .mdc rules, Windsurf's rules, GitHub Copilot's instructions, Gemini CLI's real @file.md imports, or a plain AGENTS.md. Built as each format's real multi-file structure, not one file flattened everywhere.",
      "dsgn-adopt -- the reverse skill: extracts an existing codebase's own real UI conventions (actual component variant names, the actual primitive library, actual design tokens) into a portable skill file, so new AI-generated work matches what's already shipped instead of quietly introducing a competing convention. Every claim it makes cites the file it came from.",
      'packages/mcp (@dhruvchoudhary/dsgn-mcp on npm) -- an MCP server so an agent can list, search, batch-fetch (transitive dependencies resolved and deduplicated), and scaffold components/recipes, plus read the philosophy docs themselves, directly over the Model Context Protocol -- no CLI shell-out, no repo clone.',
      'apps/site (design.dhruvchoudhary.com) -- a Next.js site that renders the philosophy and doubles as the live component showcase, built using its own `dsgn add` output rather than a separate hand-maintained demo, and serves the registry itself as static JSON at /r/*.json.',
    ],
    stack: ['TypeScript', 'Next.js', 'React', 'Tailwind CSS', 'Radix UI', 'CVA', 'Node.js', 'npm workspaces', 'MCP'],
    outcomes: [
      'Published and maintained on npm as @dhruvchoudhary/dsgn -- 56 components and 10 recipes in the registry, versioned with a real changelog.',
      "Cross-tool skill installer covering six AI coding tools' native rule formats from one source of truth, instead of a philosophy that only works in one editor.",
      "Non-destructive by default end to end: the CLI itself follows the philosophy's own copy-don't-depend, never-clobber-a-file rule, not just the components it installs.",
      'Live, self-hosting showcase at design.dhruvchoudhary.com -- the site proves the registry by using it, not by describing it.',
      'An MCP server (@dhruvchoudhary/dsgn-mcp) puts the same registry and philosophy in front of any MCP-compatible agent, not just editors with a bespoke rules format.',
    ],
    github: 'https://github.com/dhruvch1244/design',
    liveUrl: 'https://design.dhruvchoudhary.com',
  },
  {
    slug: 'lyric-viewer',
    name: 'Lyric Overlay',
    tagline: 'Beat-aware synced lyrics over the music video, the cover art, or 2,000+ live visuals.',
    role: 'Solo developer -- design, audio-reactive engine, native rewrite, and release pipeline',
    summary:
      "Detects whatever is already playing (Spotify, YouTube, any app) and shows word-synced lyrics fullscreen over the song's own music video, its cover art turned into glass, a globe or a 3D stage, or one of 2,000+ GPU visuals -- with a Director that picks the look and cuts on the drops. Windows and Linux, with macOS builds.",
    problem:
      "Lyric apps either need the source track uploaded to a service, or they show lyrics as a flat scrolling list disconnected from the music. Neither gets you something you'd actually want on a second monitor or a stream -- the words don't move like the song does, and you have to tell the app what's playing instead of it just knowing.",
    approach: [
      'System-wide "now playing" detection through the OS media controls (Windows SMTC, MPRIS on Linux) -- no manual track entry, works with Spotify, YouTube Music, a browser tab, or local files the app plays itself.',
      'Four visual modes behind one browser with live previews: 14 hand-built looks (Studio, Vinyl, Wormhole, Stage, Cover Glass/Earth/3D...), 1,755 MilkDrop presets, 34 GPU shaders and 576 Prism modes -- all driven by a measured tempo, kick/drop detector and a learned per-song energy map, so a replay shows the drop while the build-up is still playing.',
      "The Director: picks a look per song from its mood and genre, and cuts between looks and effects on the song's own structure -- drops, choruses, breakdowns -- instead of on a timer.",
      "Music video in sync: finds the song's official video, downloads it once (yt-dlp), and plays it locked to the audio with the lyrics and beat effects on top.",
      'On-device Whisper (WebAssembly) and an offline Hindi pack for tracks with no synced lyrics, plus Latin/Devanagari script toggle and translation -- timing generation never leaves the machine.',
      'Rewrote the app from Electron to Tauri v2: the installer dropped from ~116MB to ~30MB, and the backend (detection, lyric sources, translation, wallpaper mode, hotkeys, the updater) runs natively in Rust with a three-lane job engine (I/O, CPU, inference) and a crash-isolated inference sidecar.',
      'Private by default: lyrics, beat maps and history stay on the machine, crash reports are scrubbed before they leave, and "Erase everything" wipes it all in one click.',
      'One CI workflow builds signed installers for Windows, macOS and Linux (including an Arch/pacman package) with in-app auto-update.',
    ],
    stack: [
      'Rust',
      'Tauri v2',
      'WebGL / GLSL',
      'WebAssembly (Whisper)',
      'ONNX sidecar',
      'SMTC / MPRIS',
      'GitHub Actions',
    ],
    outcomes: [
      '14 looks and 2,365 visual modes (MilkDrop, shaders, Prism) behind one browser, chosen per song by the Director.',
      '~74% smaller installer after the Tauri rewrite (116MB -> 30MB), with an unchanged visual layer -- same renderer, different host.',
      'Ships on Windows (signed installer + Microsoft Store MSIX) and Linux (including Arch), builds for macOS, and updates itself.',
    ],
    github: 'https://github.com/Dhruvch1244/lyric-viewer',
    liveUrl: 'https://lyricoverlay.dhruvchoudhary.com/',
    demoUrl: 'https://lyricoverlay.dhruvchoudhary.com/demo.html',
    spotifyPlaylist: true,
    vinylDemo: true,
  },
  {
    slug: 'investlytic',
    name: 'Investlytic',
    tagline: 'A reinforcement-learning-driven stock trading platform.',
    role: 'First author -- research, system design, and implementation',
    summary:
      'A Next.js trading platform that layers reinforcement-learning recommendations on top of live market data, built alongside a companion research paper published on SSRN.',
    problem:
      'Most retail-facing "smart investing" tools are either a thin wrapper around static rules, or a research notebook that never becomes something you can actually use against live data. The gap was building both halves properly: a model worth publishing, and a platform that serves its output in real time.',
    approach: [
      'Combined LSTM sequence models with a PPO (Proximal Policy Optimization) reinforcement-learning agent to generate trading recommendations, rather than relying on either time-series forecasting or RL alone.',
      'Built the serving platform in Next.js with an Express API layer, pulling live market data and surfacing recommendations through a real dashboard instead of a static report.',
      'Firebase for auth and persistence, keeping the platform itself lightweight while the modeling stayed the deep part of the stack.',
      'Evaluated the recommendation pipeline against baseline strategies to quantify the actual lift from the RL layer, not just report that it "worked."',
    ],
    stack: ['Next.js', 'Express', 'Python', 'PyTorch', 'Firebase'],
    outcomes: [
      'Improved trading decision accuracy by 50% in evaluation against baseline strategies.',
      'Research published: "Customized Investing in the Marketplace for Stocks using Deep Learning" -- SSRN, 2025.',
    ],
    research: {
      title: 'Customized Investing in the Marketplace for Stocks using Deep Learning',
      venue: 'SSRN Research Publication, 2025',
      note: 'First author -- led research, system design, and implementation, integrating LSTM, PPO, and financial market analytics into a unified investment recommendation platform.',
      href: 'https://papers.ssrn.com/sol3/papers.cfm?abstract_id=5846062',
    },
  },
  {
    slug: 'spark',
    name: 'SPARK',
    tagline: 'A real-time smart parking reservation system.',
    role: 'Contributor -- mobile app and admin dashboard',
    summary:
      'A mobile app for reserving parking slots in real time, paired with an admin dashboard for live occupancy monitoring -- built and researched with a collaborator.',
    problem:
      "Parking availability is normally invisible until you're already circling the lot. Reserving a slot ahead of time needs live occupancy data flowing both ways: drivers need to see and hold a spot, and the lot operator needs a real-time view of what's actually filled.",
    approach: [
      'React-based mobile app for finding and reserving a slot in real time.',
      'Express + MongoDB Atlas backend keeping reservation state and occupancy in sync across every connected client.',
      'A companion admin dashboard for live occupancy monitoring, separate from the driver-facing reservation flow.',
      "Contributed alongside a collaborator whose research on the system's underlying approach was published on SSRN.",
    ],
    stack: ['React', 'Express', 'MongoDB Atlas'],
    outcomes: ['Shipped both the reservation app and the operator-facing occupancy dashboard as one connected system.'],
    github: 'https://github.com/Dhruvch1244/Smart-parking-system',
    researchLink: 'https://papers.ssrn.com/sol3/papers.cfm?abstract_id=5852982',
  },
];

export function getCaseStudy(slug: string) {
  return caseStudies.find((c) => c.slug === slug);
}
