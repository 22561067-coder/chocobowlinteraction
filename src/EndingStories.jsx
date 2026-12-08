import React, { useState, useEffect, useRef } from "react";
import { ENDING_STORIES } from "./endingStories.js";
import { CANDY_STYLES } from "./candyStyles.js";
const paths = {
  round: "M50 1a49 49 0 1 0 0 98a49 49 0 1 0 0-98",
  disc: "M50 3C78 3 98 22 98 50S78 97 50 97S2 78 2 50S22 3 50 3Z",
  seed: "M50 1C76 18 98 53 78 84C64 105 25 101 10 74C-3 50 24 12 50 1Z",
  almond: "M50 1C81 2 99 39 93 69C87 108 13 108 7 69C1 39 19 2 50 1Z"
};
const layouts = { 2: [[17, 52], [83, 52]], 3: [[16, 42], [84, 42], [18, 77]], 4: [[17, 42], [83, 42], [17, 77], [83, 77]] };
export default function EndingStories({ art, onRestart }) {
  const kind = art.candy, stories = ENDING_STORIES[kind], style = CANDY_STYLES[kind];
  const [open, setOpen] = useState(null), buttons = useRef([]);
  const [colors] = useState(() => {
    if (kind !== "mms") return stories.map(() => style.colors[0]);
    const shuffled = [...style.colors];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled.slice(0, stories.length);
  });
  function close() {
    const previous = open;
    setOpen(null);
    buttons.current[previous]?.focus({ preventScroll: true });
  }
  useEffect(() => {
    const escape = (e) => {
      if (e.key === "Escape" && open !== null) {
        e.preventDefault();
        close();
      }
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [open]);
  return <div className={"ending-stories stories-" + kind + (open !== null ? " has-open-story" : "")}>
    {open !== null && <button className="story-shade" aria-label="열린 이야기 닫기" onClick={close} />}
    {stories.map((text, i) => {
    const color = colors[i], lightText = kind !== "mms" || color === "#d9362e";
    return <button
      ref={(el) => {
        buttons.current[i] = el;
      }}
      key={i}
      className={"story-candy candy-" + kind + (open === i ? " is-open" : "")}
      style={{ "--story-x": layouts[stories.length][i][0] + "%", "--story-y": layouts[stories.length][i][1] + "%", "--candy-fill": color, "--candy-ink": lightText ? "#f3f2ed" : "#252922", "--float-delay": -i * 1.3 + "s", "--float-tilt": (i % 2 ? 6 : -6) + "deg" }}
      aria-label={open === i ? `${art.name} 이야기 ${i + 1} 닫기` : `${art.name} 이야기 ${i + 1} 열기`}
      aria-expanded={open === i}
      onClick={() => open === i ? close() : setOpen(i)}
    >
        <span className="story-candy-surface"><span className="story-candy-bounce">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d={paths[style.shape]} fill={color} /></svg>
          <span className="story-open-mark" aria-hidden="true">+</span>
          <span className="story-copy" aria-hidden={open !== i}>{text}</span>
          <span className="story-close-mark" aria-hidden="true">×</span>
        </span></span>
      </button>;
  })}
    <button className={"ending-restart restart-" + kind} onClick={onRestart} aria-label="다시하기 초코볼 — 브랜드 선택으로 돌아가기" style={{ "--restart-ink": kind === "mms" && colors[0] !== "#d9362e" ? "#252922" : "#f3f2ed" }}>
      <span className="restart-shell"><svg className="restart-shape" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d={paths[style.shape]} fill={colors[0]} /></svg>
        <svg className="restart-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 10a8 8 0 1 1 1.4 8.8M4 4v6h6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </span>
    </button>
  </div>;
}
