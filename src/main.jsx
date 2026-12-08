import React, { useState, useRef, useLayoutEffect, useEffect } from "react";
import { createRoot } from "react-dom/client";
import BrandRain from "./BrandRain.jsx";
import PourScene from "./PourScene.jsx";
import EndingStories from "./EndingStories.jsx";
import "./style.css";
function App() {
  const page = useRef(null);
  const [phase, setPhase] = useState("pick"), [selection, setSelection] = useState(null), [run, setRun] = useState(0), [compact, setCompact] = useState(false), [collapsing, setCollapsing] = useState(false);
  useLayoutEffect(() => {
    if (page.current) page.current.scrollTop = 0;
  }, [run]);
  useEffect(() => {
    const el = page.current;
    if (!el) return;
    if (phase !== "reveal") {
      el.style.removeProperty("--intro-extra");
      setCompact(false);
      setCollapsing(false);
      return;
    }
    let frame;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(() => {
      const startScroll = el.scrollTop, start = performance.now(), duration = reduced ? 1 : 1500;
      const stageRect=el.querySelector('.pour-stage').getBoundingClientRect();
      const headerRect=el.querySelector('.topbar').getBoundingClientRect();
      el.style.setProperty('--ending-stage-top',stageRect.top+'px');
      el.style.setProperty('--ending-stage-width',stageRect.width+'px');
      el.style.setProperty('--ending-header-left',headerRect.left+'px');
      el.style.setProperty('--ending-header-width',headerRect.width+'px');
      setCollapsing(true);
      function collapse(now) {
        const t = Math.min(1, (now - start) / duration), ease = t * t * (3 - 2 * t), remaining = 1 - ease;
        el.style.setProperty("--intro-extra", 110 * remaining + "dvh");
        el.scrollTop = startScroll * remaining;
        el.style.setProperty('--ending-stage-top',stageRect.top*remaining+'px');
        if (t < 1) frame = requestAnimationFrame(collapse);
        else {
          el.scrollTop = 0;
          setCompact(true);
          setCollapsing(false);
        }
      }
      frame = requestAnimationFrame(collapse);
    }, reduced ? 400 : 4200);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [phase, run]);
  useLayoutEffect(() => {
    const root=document.documentElement;
    root.style.setProperty('--app-background',phase==='reveal'?selection?.art?.ending?.wash??'#f3f2ed':'#f3f2ed');
    return()=>root.style.removeProperty('--app-background');
  },[phase,selection]);
  function choose(b, art, from) {
    if (phase !== "pick") return false;
    setSelection({ art, from });
    setPhase("pour");
    return true;
  }
  function restart() {
    setCompact(false);
    setCollapsing(false);
    setPhase("pick");
    setSelection(null);
    setRun((n) => n + 1);
  }
  return <main ref={page} className={"experience phase-" + phase + (compact ? " is-compact" : "") + (collapsing ? " is-collapsing" : "")} key={run} style={{ "--ending-core": selection?.art?.ending?.core ?? "#eee1a5", "--ending-wash": selection?.art?.ending?.wash ?? "#f2e8c5", "--ending-edge": selection?.art?.ending?.edge ?? "#f4efdf" }}>
    <div className="backdrop" /><div className="ending-wash" aria-hidden="true" /><div className="screen-grain" />
    <header className="topbar"><div className="wordmark">CHOCOBOWL</div><div className="steps"><span className={phase === "pick" ? "current" : ""}>PICK</span><i /><span className={phase === "pour" ? "current" : ""}>POUR</span><i /><span className={phase === "reveal" ? "current" : ""}>DISCOVER</span></div></header>
    <div className="intro-journey"><BrandRain onChoose={choose} ending={phase === "reveal"} /><div className="pour-stage"><PourScene selection={selection} active={phase !== "pick"} revealed={phase === "reveal"} onComplete={() => setPhase("reveal")} />
    {phase === "reveal" && <section className="discover" aria-label="내 취향과 TMI"><h1 className={"ending-brand-title title-" + selection?.art?.candy}>{selection?.art?.titleLines?.map((line) => <span key={line}>{line}</span>)}</h1><EndingStories art={selection.art} onRestart={restart} /></section>}
    </div></div>
  </main>;
}
createRoot(document.getElementById("root")).render(<React.StrictMode><App /></React.StrictMode>);
