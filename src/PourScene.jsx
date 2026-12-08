import React, { useEffect, useRef, useLayoutEffect, useState } from "react";
import IntroPackage from "./IntroPackage.jsx";
import { createPour, advancePour } from "./physics.js";
import { drawPour as draw } from "./bowlRenderer.js";
export default function PourScene({ selection, active = false, revealed, onComplete }) {
  const canvas = useRef(), world = useRef(null), holding = useRef(false), movingWorld = useRef(), sent = useRef(false);
  const [arrived, setArrived] = useState(false), bagNode = useRef(null), enabled = useRef(false);
  if (!world.current) world.current = createPour();
  enabled.current = active && arrived && !revealed;
  useLayoutEffect(() => {
    if (!selection) {
      setArrived(false);
      return;
    }
    world.current = createPour(selection.art?.candy ?? "maltesers");
    sent.current = false;
    holding.current = false;
    const node = bagNode.current, from = selection.from, to = node?.getBoundingClientRect();
    let animation;
    if (node && from && to) {
      const dx = from.left + from.width / 2 - (to.left + to.width / 2), dy = from.top + from.height / 2 - (to.top + to.height / 2);
      animation = node.animate([{ transform: "translate(" + dx + "px," + dy + "px) rotate(0deg) scale(" + Math.min(2, from.width / to.width) + ")" }, { transform: "translate(0,0) rotate(158deg) scale(1)" }], { duration: 1e3, easing: "cubic-bezier(.22,.7,.2,1)", fill: "both" });
    }
    const timer = setTimeout(() => setArrived(true), 1050);
    return () => {
      clearTimeout(timer);
      animation?.cancel();
    };
  }, [selection]);
  useEffect(() => {
    const el = canvas.current, ctx = el.getContext("2d");
    let frame, last = performance.now(), w = 0, h = 0, dirty = true, visible = true;
    function resize() {
      dirty = true;
      const r = el.getBoundingClientRect();
      w = r.width;
      h = r.height;
      const d = Math.min(window.devicePixelRatio || 1, 1.5);
      el.width = Math.round(w * d);
      el.height = Math.round(h * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
    }
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    resize();
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) dirty = true;
    });
    visibility.observe(el);
    function loop(now) {
      const dt = (now - last) / 1e3;
      last = now;
      const info = enabled.current ? advancePour(world.current, holding.current, dt) : { reveal: false };
      if (dirty || visible && enabled.current) {
        draw(ctx, w, h, world.current);
        dirty = false;
      }
      const pressure = world.current.pressure;
      movingWorld.current.style.setProperty("--pressure", pressure);
      movingWorld.current.style.setProperty("--jx", `${Math.sin(now * 0.061) * pressure * 8}px`);
      movingWorld.current.style.setProperty("--jy", `${Math.cos(now * 0.047) * pressure * 5.5}px`);
      if (info.reveal && !sent.current) {
        sent.current = true;
        holding.current = false;
        onComplete();
      }
      frame = requestAnimationFrame(loop);
    }
    const down = (e) => {
      if (e.code === "Space" && enabled.current) {
        e.preventDefault();
        holding.current = true;
      }
    };
    const up = (e) => {
      if (e.code === "Space") {
        e.preventDefault();
        holding.current = false;
      }
    };
    const clear = () => {
      holding.current = false;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);
    document.addEventListener("visibilitychange", clear);
    frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      visibility.disconnect();
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
      document.removeEventListener("visibilitychange", clear);
    };
  }, []);
  function press(e) {
    if (!enabled.current) return;
    if (e.button !== 0) return;
    holding.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function release(e) {
    holding.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  }
  return <section className={"pour-phase " + (revealed ? "revealed" : "") + (!active ? " waiting" : "")} onPointerDown={press} onPointerUp={release} onPointerCancel={release} aria-label="길게 눌러 초코볼 그릇 채우기">
    <div className="pour-world" ref={movingWorld}><canvas ref={canvas} aria-label="봉지에서 떨어져 그릇에 쌓이는 초코볼" /><div className="bowl-drop-target" aria-label="초코 봉지를 담는 그릇" /><div className="pouring-bag" ref={bagNode} style={{ visibility: selection ? "visible" : "hidden" }}>{selection?.art ? <div className="pouring-package"><IntroPackage art={selection.art} /></div> : null}</div></div>
    <div className="hold-hint" style={{ visibility: arrived ? "visible" : "hidden" }}><span className="hold-ring"><i /></span><span>PRESS &amp; HOLD ANYWHERE</span></div>
  </section>;
}
