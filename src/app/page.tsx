"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { motion, AnimatePresence } from "motion/react";
import { Howl } from "howler";
import { birthday } from "@/config/birthday";
import MotionCanvas from "@/components/motion-canvas";

type Scene = 0 | 1 | 2 | 3 | 4 | 5 | 6;
const sceneNames = ["The beginning", "The invitation", "A little world of wonders", "Birthday celebration", "A letter for you", "Little video wishes", "The final wish"];

function SceneButton({ children, onClick, secondary = false }: { children: React.ReactNode; onClick: () => void; secondary?: boolean }) {
  return <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: .97 }} className={secondary ? "button button-quiet" : "button"} onClick={onClick}>{children}<span aria-hidden="true"> ↗</span></motion.button>;
}

function formatVideoTime(seconds: number) {
  if (!Number.isFinite(seconds)) return "0:00";
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}

function BirthdayVideoPlayer({ video, index }: { video: (typeof birthday.videos)[number]; index: number }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const playerRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [failed, setFailed] = useState(false);
  const togglePlayback = () => {
    const player = videoRef.current;
    if (!player) return;
    if (player.paused) void player.play().catch(() => setFailed(true));
    else player.pause();
  };
  const toggleFullscreen = async () => {
    const frame = playerRef.current;
    try {
      if (frame?.requestFullscreen) await frame.requestFullscreen();
      else {
        const player = videoRef.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
        player?.webkitEnterFullscreen?.();
      }
    } catch {
      // Fullscreen can be unavailable in embedded/mobile browsers; playback remains usable.
    }
  };

  return <>
    <div className={`video-player ${playing ? "is-playing" : ""}`} ref={playerRef}>
      <video ref={videoRef} preload="metadata" playsInline width="320" height="400" aria-label={video.title} muted={muted} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)} onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)} onEnded={() => setPlaying(false)} onError={() => setFailed(true)}>
        <source src={video.src} type="video/mp4"/>Your browser does not support video playback.
      </video>
      <div className="video-player-topline"><span>MOONLIT MOMENT</span><i>{String(index + 1).padStart(2, "0")} / {String(birthday.videos.length).padStart(2, "0")}</i></div>
      {!playing && <button type="button" className="video-center-play" onClick={togglePlayback} aria-label={failed ? "Video unavailable" : currentTime > 0 ? "Resume video" : "Play video"}><span aria-hidden="true">{failed ? "×" : "▶"}</span><i>{failed ? "VIDEO UNAVAILABLE" : currentTime > 0 ? "RESUME THIS MOMENT" : "PLAY THIS MOMENT"}</i></button>}
      <div className="video-control-bar">
        <button type="button" className="video-control-button" onClick={togglePlayback} aria-label={playing ? "Pause video" : "Play video"}>{playing ? "Ⅱ" : "▶"}</button>
        <span className="video-time">{formatVideoTime(currentTime)} <i>/</i> {formatVideoTime(duration)}</span>
        <input className="video-seek" type="range" min="0" max={duration || 1} step="0.1" value={currentTime} onChange={(event) => { const time = Number(event.currentTarget.value); if (videoRef.current) videoRef.current.currentTime = time; setCurrentTime(time); }} aria-label="Seek through video" style={{ "--seek-progress": `${duration ? (currentTime / duration) * 100 : 0}%` } as React.CSSProperties}/>
        <button type="button" className={`video-control-button ${muted ? "is-muted" : ""}`} onClick={() => setMuted((value) => !value)} aria-label={muted ? "Unmute video" : "Mute video"}>{muted ? "×" : "♪"}</button>
        <button type="button" className="video-control-button" onClick={() => void toggleFullscreen()} aria-label="View video fullscreen">⛶</button>
      </div>
    </div>
    <figcaption className="video-player-caption"><span>{String(index + 1).padStart(2, "0")}</span>{video.title}<i>✦</i></figcaption>
  </>;
}

function VideoPeek({ video, index, side, onClick }: { video: (typeof birthday.videos)[number]; index: number; side: "left" | "right"; onClick: () => void }) {
  const sideDirection = side === "left" ? -1 : 1;
  return <motion.button className={`video-peek ${side}`} onClick={onClick} aria-label={`Show ${video.title}`} initial={{ opacity: 0, x: sideDirection * 22, rotateY: sideDirection * 8, scale: .78 }} animate={{ opacity: .34, x: 0, rotateY: sideDirection * 5, scale: .86 }} exit={{ opacity: 0, x: sideDirection * 18, rotateY: sideDirection * 9, scale: .8 }} whileHover={{ opacity: .58, scale: .9 }} transition={{ type: "spring", stiffness: 190, damping: 25, mass: .9 }}>
    <video muted playsInline preload="metadata" width="320" height="400" aria-hidden="true" tabIndex={-1}><source src={video.src} type="video/mp4"/></video>
    <span className="video-peek-shade"/><span className="video-peek-play" aria-hidden="true">▶</span><span className="video-peek-caption"><i>{String(index + 1).padStart(2, "0")}</i>{video.title}</span>
  </motion.button>;
}

function Sky({ garden = false }: { garden?: boolean }) {
  return <div className={garden ? "sky garden-sky" : "sky"} aria-hidden="true"><div className="moon"/><div className="moon-halo"/>
    <div className="cloud cloud-one"/><div className="cloud cloud-two"/><div className="cloud cloud-three"/>
    {Array.from({ length: 44 }, (_, i) => <i className="star" key={i} style={{ "--x": `${(i * 67 + 9) % 100}%`, "--y": `${(i * 37 + 4) % 75}%`, "--delay": `${(i % 9) * -.7}s`, "--size": `${i % 5 === 0 ? 3 : 1.4}px` } as React.CSSProperties}/>)}</div>;
}

function Envelope({ opened }: { opened: boolean }) {
  return <div className={`envelope-wrap ${opened ? "opened" : ""}`}><div className="letter-peek"><span>For Tanha</span><span className="mini-sparkle">✦</span></div><div className="envelope"><div className="envelope-back"/><div className="envelope-front"/><div className="flap"/><span className="seal">✦</span></div></div>;
}

function Cake({ out }: { out: boolean[] }) {
  return <div className="cake-art" aria-label="Illustrated birthday cake with three candles"><div className="cake-sparkle s1">✧</div><div className="cake-sparkle s2">✦</div><div className="flame-row">{out.map((extinguished, i) => <div className="candle-wrap" key={i}><span className={`flame ${extinguished ? "extinguished" : ""}`}/><span className="candle"/></div>)}</div><div className="cake-top"/><div className="cake-layer"><span className="icing-drip d1"/><span className="icing-drip d2"/><span className="icing-drip d3"/><span className="berry b1">✦</span><span className="berry b2">✿</span><span className="berry b3">✦</span></div><div className="cake-plate"/></div>;
}

function GardenArt() {
  return <div className="garden-art" aria-hidden="true"><div className="garden-hill hill-back"/><div className="garden-hill hill-mid"/><div className="garden-hill hill-front"/>
    <div className="storybook-tree tree-left"><i/><b/><span/></div><div className="storybook-tree tree-right"><i/><b/><span/></div>
    <div className="arch"><div className="arch-inner"/><span className="arch-star">✦</span></div><div className="flower flower-a">✿</div><div className="flower flower-b">✽</div><div className="flower flower-c">✿</div>
    {Array.from({ length: 15 }, (_, i) => <i key={i} className="firefly" style={{ "--x": `${(i * 59 + 6) % 95}%`, "--y": `${(i * 29 + 18) % 72}%`, "--delay": `${(i % 7) * -.8}s` } as React.CSSProperties}/>)}<div className="butterfly butterfly-a">✧</div><div className="butterfly butterfly-b">✦</div></div>;
}

export default function Home() {
  const [scene, setScene] = useState<Scene>(0);
  const [opened, setOpened] = useState(false);
  const [out, setOut] = useState([false, false, false]);
  const [celebrated, setCelebrated] = useState(false);
  const [letterOpen, setLetterOpen] = useState(false);
  const [activeVideo, setActiveVideo] = useState(0);
  const [videoDirection, setVideoDirection] = useState(1);
  const [musicOn, setMusicOn] = useState(false);
  const [audioMissing, setAudioMissing] = useState(false);
  const [webglReady, setWebglReady] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const howlRef = useRef<Howl | null>(null);
  const videoTouchStart = useRef<number | null>(null);
  const handleCanvasReady = useCallback(() => setWebglReady(true), []);

  useEffect(() => {
    const audio = new Howl({ src: [birthday.audio.src], loop: true, volume: .23, html5: true, onloaderror: () => setAudioMissing(true), onplayerror: () => setAudioMissing(true) });
    howlRef.current = audio;
    return () => { audio.unload(); timelineRef.current?.kill(); };
  }, []);

  const transitionTo = useCallback((next: Scene) => {
    if (next === 1) setOpened(false);
    if (next === 3) { setOut([false, false, false]); setCelebrated(false); }
    if (next === 4) setLetterOpen(false);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setScene(next); return; }
    const stage = stageRef.current;
    if (!stage) { setScene(next); return; }
    timelineRef.current?.kill();
    const tl = gsap.timeline();
    timelineRef.current = tl;
    tl.to(stage, { opacity: 0, y: -10, duration: .32, ease: "power2.in" }).add(() => setScene(next)).fromTo(stage, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: .72, ease: "power3.out", clearProps: "all" });
  }, []);

  useEffect(() => {
    if (scene === 1) {
      const t = window.setTimeout(() => { gsap.to(".envelope-wrap", { y: -5, duration: 1.8, yoyo: true, repeat: -1, ease: "sine.inOut" }); }, 50);
      return () => { window.clearTimeout(t); gsap.killTweensOf(".envelope-wrap"); };
    }
  }, [scene]);

  const continueFromInvite = () => {
    setOpened(true);
  };
  const changeVideo = (direction: number) => {
    setVideoDirection(direction);
    setActiveVideo((current) => (current + direction + birthday.videos.length) % birthday.videos.length);
  };
  const extinguish = () => {
    if (out.every(Boolean)) return;
    setOut([true, true, true]);
    setCelebrated(true);
  };
  const toggleMusic = () => {
    if (audioMissing) return;
    const audio = howlRef.current;
    if (!audio) return;
    if (musicOn) { audio.pause(); setMusicOn(false); } else { audio.play(); setMusicOn(true); }
  };
  const replay = () => { setOpened(false); setOut([false, false, false]); setCelebrated(false); setLetterOpen(false); transitionTo(0); };

  return <main className={`experience scene-${scene}`}>
    {!webglReady && scene === 0 && <Sky/>}{!webglReady && scene === 2 && <><Sky garden/><GardenArt/></>}{!webglReady && (scene === 5 || scene === 6) && <Sky/>}<MotionCanvas scene={scene} invitationOpen={opened} extinguished={out} onReady={handleCanvasReady}/>{webglReady && scene === 0 && <span className="moon-control-hint" aria-hidden="true">DRAG TO EXPLORE <i>↗</i></span>}
    <div className="grain" aria-hidden="true"/><header className="topbar"><a className="wordmark" href="#home" onClick={e => { e.preventDefault(); replay(); }}>✦ <span>A Little World</span></a><span className="chapter">{String(scene + 1).padStart(2, "0")} / 07 <i/></span><button className="music-toggle" onClick={toggleMusic} aria-pressed={musicOn} aria-label={audioMissing ? "Music unavailable" : musicOn ? "Turn music off" : "Turn music on"}><span>{musicOn ? "♪" : "♫"}</span><span className="music-label">{audioMissing ? "Music unavailable" : musicOn ? "Music on" : "Music off"}</span><i className={musicOn ? "equalizer playing" : "equalizer"}><b/><b/><b/></i></button></header>
    <div className="scene-stage" ref={stageRef} id="home" onClick={scene === 3 ? extinguish : undefined}>
      <AnimatePresence mode="wait">
        {scene === 0 && <motion.section key="opening" className="scene-content opening" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, delay: .25 }}><p className="eyebrow"><span/> A STORY FOR ONE BRIGHT SOUL <span/></p><h1>Somewhere in<br/>this little <em>universe,</em></h1><p className="opening-copy">{birthday.messages.opening}</p><SceneButton onClick={() => transitionTo(1)}>Follow the starlight</SceneButton><div className="scroll-note">A little journey awaits <span>↓</span></div></motion.section>}
        {scene === 1 && <motion.section key="invitation" className="scene-content invitation" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><p className="eyebrow">A NOTE CARRIED BY MOONLIGHT</p><h2>An invitation<br/>from <em>the stars</em></h2><button className={`envelope-button ${webglReady ? "envelope-button-3d" : ""}`} onClick={continueFromInvite} aria-label={opened ? "Birthday invitation opened" : "Open the golden invitation"}>{!webglReady && <Envelope opened={opened}/>}<span className="envelope-hit-area" aria-hidden="true"/>{opened && webglReady && <span className="envelope-insert-copy"><b>Dear {birthday.recipient.name},</b><i>Happy 14th, little sis! Keep dreaming big and smiling bright.</i></span>}</button><p className="hint">{opened ? "Your little story is waiting inside" : "Tap the golden seal to open"}</p>{opened && <SceneButton onClick={() => transitionTo(2)}>Continue into your little world</SceneButton>}</motion.section>}
        {scene === 2 && <motion.section key="garden" className="scene-content garden-content" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><p className="eyebrow">A LITTLE WORLD OF WONDERS</p><h2>For you, <em>Tanha</em></h2><p className="garden-intro">A garden grew where the wishing stars fell.</p><div className="wishes">{birthday.messages.garden.map((wish, i) => <motion.p key={wish} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .35 + i * .22 }}><span>✧</span>{wish}</motion.p>)}</div><SceneButton onClick={() => transitionTo(3)}>Make a birthday wish</SceneButton></motion.section>}
        {scene === 3 && <motion.section key="cake" className={`scene-content celebration ${webglReady ? "celebration-3d" : ""} ${celebrated ? "celebration-done" : ""}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }}><p className="eyebrow">A WISH, JUST FOR YOU</p><h2>{celebrated ? `${birthday.recipient.wish}, ${birthday.recipient.shortName}!` : "Close your eyes & wish"}</h2>{!webglReady && <Cake out={out}/>}<button className="blow-button" onClick={(event) => { event.stopPropagation(); extinguish(); }} disabled={out.every(Boolean)}>{out.every(Boolean) ? "Your wish is on its way ✦" : "Tap anywhere to blow out the candles"}</button><div className="candle-progress" aria-label={`${out.filter(Boolean).length} of 3 candles blown out`}>{out.map((v, i) => <span className={v ? "lit-out" : ""} key={i}/>)}</div>{celebrated && <><div className="celebration-burst" aria-hidden="true"><i>✦</i><i>✧</i><i>✷</i><i>✦</i><i>✧</i></div><SceneButton onClick={() => transitionTo(4)}>Read your birthday letter</SceneButton></>}</motion.section>}
        {scene === 4 && <motion.section key="letter" className="scene-content letter-scene" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><p className="eyebrow">A LETTER JUST FOR YOU</p><button className={`letter-card ${letterOpen ? "letter-open" : ""}`} onClick={() => setLetterOpen(true)} aria-label="Open the birthday letter"><span className="letter-topline">A little note for Tanha <i>✦</i></span><span className="letter-rule"/><span className="letter-body">{letterOpen ? birthday.messages.letter : "With love, on your special day…"}</span>{!letterOpen && <span className="letter-open-hint">Tap to unfold <b>↓</b></span>}<span className="letter-sign">with warmest wishes <i>✧</i></span></button>{letterOpen && <SceneButton onClick={() => transitionTo(5)}>Watch your birthday videos</SceneButton>}</motion.section>}
        {scene === 5 && <motion.section key="videos" className="scene-content video-scene" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .65 }}><p className="eyebrow">A FEW LITTLE MOMENTS</p><h2>Just for you, <em>Tanha</em></h2><p className="video-intro">Three little videos to brighten your birthday.</p><div className="video-carousel" onTouchStart={(event) => { videoTouchStart.current = event.touches[0]?.clientX ?? null; }} onTouchEnd={(event) => { const start = videoTouchStart.current; videoTouchStart.current = null; if (start === null) return; const end = event.changedTouches[0]?.clientX; if (end !== undefined && Math.abs(end - start) > 44) changeVideo(end < start ? 1 : -1); }}><motion.span className="video-orbit" aria-hidden="true" animate={{ rotate: 360 }} transition={{ duration: 32, repeat: Infinity, ease: "linear"}}/><motion.span className="video-star video-star-one" aria-hidden="true" animate={{ y: [0, -9, 0], opacity: [.45, 1, .45] }} transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}>✦</motion.span><motion.span className="video-star video-star-two" aria-hidden="true" animate={{ y: [0, 8, 0], opacity: [.35, .85, .35] }} transition={{ duration: 4.1, repeat: Infinity, ease: "easeInOut", delay: .6 }}>✧</motion.span><AnimatePresence initial={false} mode="sync"><VideoPeek key={`${birthday.videos[(activeVideo + birthday.videos.length - 1) % birthday.videos.length].src}-left`} video={birthday.videos[(activeVideo + birthday.videos.length - 1) % birthday.videos.length]} index={(activeVideo + birthday.videos.length - 1) % birthday.videos.length} side="left" onClick={() => changeVideo(-1)}/></AnimatePresence><button className="video-arrow previous" onClick={() => changeVideo(-1)} aria-label="Previous video">←</button><div className="video-slide-window"><AnimatePresence mode="popLayout" initial={false}><motion.figure className="video-item" key={birthday.videos[activeVideo].src} initial={{ opacity: 0, x: videoDirection * 92, z: -80, rotateY: videoDirection * 14, scale: .82 }} animate={{ opacity: 1, x: 0, z: 24, rotateY: 0, scale: 1 }} exit={{ opacity: 0, x: videoDirection * -76, z: -55, rotateY: videoDirection * -10, scale: .88 }} transition={{ type: "spring", stiffness: 165, damping: 24, mass: .9 }}><BirthdayVideoPlayer key={birthday.videos[activeVideo].src} video={birthday.videos[activeVideo]} index={activeVideo}/></motion.figure></AnimatePresence></div><button className="video-arrow next" onClick={() => changeVideo(1)} aria-label="Next video">→</button><AnimatePresence initial={false} mode="sync"><VideoPeek key={`${birthday.videos[(activeVideo + 1) % birthday.videos.length].src}-right`} video={birthday.videos[(activeVideo + 1) % birthday.videos.length]} index={(activeVideo + 1) % birthday.videos.length} side="right" onClick={() => changeVideo(1)}/></AnimatePresence></div><div className="video-progress" aria-label={`Video ${activeVideo + 1} of ${birthday.videos.length}`}><span>{String(activeVideo + 1).padStart(2, "0")}</span><div>{birthday.videos.map((video, index) => <button key={video.src} className={activeVideo === index ? "active" : ""} onClick={() => { setVideoDirection(index > activeVideo ? 1 : -1); setActiveVideo(index); }} aria-label={`Play video ${index + 1}`} aria-current={activeVideo === index ? "step" : undefined}/>)}</div><span>{String(birthday.videos.length).padStart(2, "0")}</span></div><SceneButton onClick={() => transitionTo(6)}>One last little wish</SceneButton></motion.section>}
        {scene === 6 && <motion.section key="finale" className="scene-content finale" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1 }}><div className="finale-orbit orbit-one"/><div className="finale-orbit orbit-two"/><div className="finale-fireworks" aria-hidden="true"><span className="firework firework-left"/><span className="firework firework-right"/><span className="firework firework-high"/></div><p className="eyebrow"><span/> TODAY, THE STARS CELEBRATE YOU <span/></p><p className="finale-prelude">For the one and only</p><h1>Happy Birthday,<br/><em>{birthday.recipient.name}!</em></h1><div className="finale-divider">✦ <span/> ✧ <span/> ✦</div><p className="final-message">{birthday.messages.finale}</p><SceneButton secondary onClick={replay}>Take the journey again</SceneButton><div className="finale-confetti" aria-hidden="true">✦　·　✧　·　✦</div></motion.section>}
      </AnimatePresence>
    </div>
    <footer className="footer"><span>MADE OF MOONLIGHT & GOOD WISHES</span><span className="footer-dot">✦</span><span>{birthday.experienceTitle.toUpperCase()}</span></footer>
    <nav className="scene-dots" aria-label="Journey progress">{sceneNames.map((name, i) => <button key={name} className={scene === i ? "active" : ""} onClick={() => transitionTo(i as Scene)} aria-label={`Go to ${name}`} aria-current={scene === i ? "step" : undefined}/>)}</nav>
  </main>;
}
