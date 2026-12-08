import React, { useEffect, useRef, useState } from "react";
import { BRANDS } from "./content.js";
import IntroPackage from "./IntroPackage.jsx";
import { introPackageFor } from "./introPackages.js";
import { RAIN, packetX } from "./rainConfig.js";
export default function BrandRain({ onChoose, disabled = false, ending = false }) {
  const field = useRef(), objects = useRef([]), drag = useRef(null), serial = useRef(0), noticeTimer = useRef();
  const [views, setViews] = useState([]), [dragging, setDragging] = useState(false), [over, setOver] = useState(false), [notice, setNotice] = useState(""), [hoverNote, setHoverNote] = useState(null);
  const disabledRef = useRef(disabled);
  disabledRef.current = disabled;
  const endingRef = useRef(ending);
  endingRef.current = ending;
  function bowlRect() {
    const c = field.current?.parentElement.querySelector(".pour-stage canvas");
    if (!c) return null;
    const r = c.getBoundingClientRect(), scale = Math.min(r.width / 1e3, r.height / 700);
    return { left: r.left + r.width / 2 - 224 * scale, right: r.left + r.width / 2 + 224 * scale, top: r.top + r.height / 2 + 3 * scale, bottom: r.top + r.height / 2 + 218 * scale };
  }
  function overBowl(x, y) {
    const r = bowlRect();
    return r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  }
  function say(s) {
    setNotice(s);
    clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(""), 2200);
  }
  useEffect(() => {
    const el = field.current;
    let frame, last = performance.now(), spawn = 0, active = true, endingAt = null;
    const rect = el.getBoundingClientRect(), w = rect.width, h = rect.height;
    const baseWidth=w<window.innerHeight?151:w<=850?172:Math.min(284,Math.max(172,w*.1846));
    const initialWidth=baseWidth*1.6;
    const positions = [[0.04, 0.14, 0, -10], [0.29, 0.4, 1, 12], [0.53, 0.2, 2, 8], [0.76, 0.56, 0, -9], [0.96, -0.15, 3, 7]];
    objects.current = positions.map(([x,y,brand,angle])=>{
      const art=introPackageFor(BRANDS[brand]);
      return {id:serial.current++,brand:BRANDS[brand],art,x:packetX(w,baseWidth*art.scale,x),y:y*h,vy:RAIN.fallSpeed+Math.random()*12,angle,node:null,hover:false,boost:0,bounce:0};
    });
    setViews([...objects.current]);
    function loop(now) {
      if (!active) return;
      if (endingRef.current) {
        endingAt ??= now;
        if (now - endingAt > 4300) return;
      }
      const dt = Math.min((now - last) / 1e3, 0.04);
      last = now;
      spawn += dt;
      const bounds = el.getBoundingClientRect();
      const d = drag.current, scroller = el.closest(".experience");
      if (d && scroller) {
        const vr = scroller.getBoundingClientRect();
        const edge = d.cy > vr.bottom - 65 ? 1 : d.cy < vr.top + 65 ? -1 : 0;
        scroller.scrollTop += edge * dt * 540;
        d.item.y = d.y + (d.cy - d.sy) + (scroller.scrollTop - d.scroll);
        setOver(Boolean(overBowl(d.cx, d.cy)));
      }
      const packetNodes = objects.current.map((i) => i.node).filter(Boolean);
      const packetWidth = Math.max(initialWidth, ...packetNodes.map((n) => n.offsetWidth));
      const packetHeight = Math.max(364 * 1.6, ...packetNodes.map((n) => n.offsetHeight));
      if (!disabledRef.current && !endingRef.current && spawn > RAIN.spawnInterval && objects.current.length < RAIN.maxPackets) {
        spawn = 0;
        const index = Math.random() < 0.65 ? 0 : 1 + Math.floor(Math.random() * 3);
        objects.current.push({ id: serial.current++, brand: BRANDS[index], art: introPackageFor(BRANDS[index]), x: packetX(bounds.width, packetWidth), y: -packetHeight - 28, vy: RAIN.fallSpeed, angle: (Math.random() - 0.5) * 28, node: null, hover: false, boost: 0, bounce: 0 });
        setViews([...objects.current]);
      }
      let removed = false;
      for (const item of objects.current) {
        if (drag.current?.item.id !== item.id) {
          item.boost = Math.max(0, item.boost - dt);
          if (item.spring) {
            const spring = item.spring;
            spring.age += dt;
            spring.v += ((spring.y - item.y) * 28 - spring.v * 7) * dt;
            item.y += spring.v * dt;
            item.vy = 0;
            if (spring.age > 1.65 && Math.abs(spring.v) < 45) {
              item.spring = null;
              item.vy = RAIN.fallSpeed;
            }
          } else if (item.bounce > 0) {
            item.bounce -= dt;
            item.vy += 650 * dt;
            if (item.y < 95) {
              item.y = 95;
              item.vy = Math.max(item.vy, 80);
            }
          } else {
            const target = item.boost > 0 ? RAIN.clickSpeed : item.hover ? RAIN.hoverSpeed : RAIN.fallSpeed;
            item.vy += (target - item.vy) * (1 - Math.exp(-dt * 7));
          }
          item.x = Math.max(packetX(bounds.width, item.node?.offsetWidth ?? packetWidth, 0), Math.min(packetX(bounds.width, item.node?.offsetWidth ?? packetWidth, 1), item.x));
          if (!item.spring) item.y += item.vy * dt;
        }
        if (item.node) {
          item.node.style.transform = `translate3d(${item.x}px,${item.y}px,0) rotate(${item.angle}deg)`;
          item.node.style.zIndex = drag.current?.item.id === item.id ? "9" : "2";
          const held = drag.current?.item.id === item.id || Boolean(item.spring);
          const fade = Math.max(0, Math.min(1, (item.y + item.node.offsetHeight / 2 - bounds.height + window.innerHeight * 1.5) / (window.innerHeight * 0.65)));
          item.node.style.opacity = disabledRef.current ? "0" : held ? "1" : String(1 - fade);
          item.node.style.filter = held ? "none" : `blur(${fade * 9}px)`;
          item.node.style.visibility = !held && (fade >= 1 || disabledRef.current) ? "hidden" : "visible";
        }
      }
      objects.current = objects.current.filter((i) => {
        if (i.y > bounds.height + 200 && drag.current?.item.id !== i.id) {
          removed = true;
          return false;
        }
        return true;
      });
      if (removed) setViews([...objects.current]);
      frame = requestAnimationFrame(loop);
    }
    frame = requestAnimationFrame(loop);
    const blur = () => {
      if (drag.current) {
        drag.current.item.vy = RAIN.fallSpeed;
        drag.current = null;
        setDragging(false);
        setOver(false);
      }
    };
    window.addEventListener("blur", blur);
    return () => {
      active = false;
      cancelAnimationFrame(frame);
      clearTimeout(noticeTimer.current);
      window.removeEventListener("blur", blur);
    };
  }, []);
  function showNote(item) {
    setHoverNote(item.art.note ? { id: item.id, text: item.art.note } : null);
  }
  function hideNote(item) {
    setHoverNote((current) => current?.id === item.id ? null : current);
  }
  function down(e, item) {
    if (e.button !== 0 || disabledRef.current || endingRef.current) return;
    e.preventDefault();
    setHoverNote(null);
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { item, sx: e.clientX, sy: e.clientY, x: item.x, y: item.y, cx: e.clientX, cy: e.clientY, scroll: field.current.closest(".experience").scrollTop, moved: false };
  }
  function move(e) {
    const d = drag.current;
    if (!d) return;
    d.cx = e.clientX;
    d.cy = e.clientY;
    const dx = e.clientX - d.sx, dy = e.clientY - d.sy + field.current.closest(".experience").scrollTop - d.scroll;
    if (Math.hypot(dx, dy) > 6) d.moved = true;
    if (d.moved) {
      const r = field.current.getBoundingClientRect();
      d.item.x = d.x + dx;
      d.item.y = d.y + dy;
      setDragging(true);
      setOver(Boolean(overBowl(e.clientX, e.clientY)));
    }
  }
  function release(e) {
    const d = drag.current;
    if (!d) return;
    const r = field.current.getBoundingClientRect();
    const dropped = d.moved && overBowl(e.clientX, e.clientY);
    drag.current = null;
    setDragging(false);
    setOver(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    if (dropped && d.item.brand.favorite) {
      const from = d.item.node.getBoundingClientRect();
      setHoverNote(null);
      if (onChoose(d.item.brand, d.item.art, { left: from.left, top: from.top, width: from.width, height: from.height })) {
        objects.current = objects.current.filter((item) => item.id !== d.item.id);
        setViews([...objects.current]);
        return;
      }
    }
    if (dropped) {
      d.item.spring = { y: Math.max(95, r.height - window.innerHeight * 1.6 - (d.item.node?.offsetHeight ?? 200) * 0.5), v: -window.innerHeight * 0.85, age: 0 };
      d.item.bounce = 0;
      d.item.hover = false;
      d.item.node?.querySelector(".intro-package-art")?.animate([{ transform: "scale(1.12,.82)" }, { transform: "scale(.94,1.08)", offset: 0.4 }, { transform: "scale(1.025,.98)", offset: 0.75 }, { transform: "scale(1,1)" }], { duration: 1e3, easing: "cubic-bezier(.22,.7,.25,1)" });
      say(d.item.art.note);
    } else if (!d.moved) {
      d.item.boost = 0.9;
      d.item.hover = false;
    } else {
      const pw = d.item.node?.offsetWidth ?? 140;
      d.item.vy = RAIN.fallSpeed;
      d.item.x = Math.max(packetX(r.width, pw, 0), Math.min(packetX(r.width, pw, 1), d.item.x));
      d.item.y = Math.max(95, d.item.y);
    }
  }
  return <section className={"pick-phase " + (dragging ? "is-dragging" : "")} ref={field} aria-label="브랜드 선택">
    <div className="packet-field">{views.map((item) => <button className={"packet " + (item.art ? "svg-packet " : "") + (!item.brand.favorite ? "muted-packet" : "")} key={item.id} ref={(node) => {
    item.node = node;
  }} style={{ "--packet-scale": item.art?.scale ?? 1, transform: `translate3d(${item.x}px,${item.y}px,0) rotate(${item.angle}deg)` }} aria-label={`${item.art?.name ?? item.brand.name.replace("\n", " ")} ${item.brand.year}${item.brand.favorite ? " 관심 브랜드" : ""} — 아래로 드래그`} onPointerDown={(e) => down(e, item)} onPointerMove={move} onPointerUp={release} onPointerCancel={() => {
    drag.current = null;
    setDragging(false);
    setOver(false);
    item.vy = RAIN.fallSpeed;
  }} aria-describedby={hoverNote?.id === item.id ? "intro-hover-note" : void 0} onFocus={() => showNote(item)} onBlur={() => hideNote(item)} onPointerEnter={() => {
    item.hover = true;
    showNote(item);
  }} onPointerLeave={() => {
    item.hover = false;
    hideNote(item);
  }} onKeyDown={(e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (item.brand.favorite) onChoose(item.brand, item.art, null);
      else {
        item.vy = -650;
        item.bounce = 1.35;
        say("컬러 초코 봉지를 골라보세요.");
      }
    }
  }}><IntroPackage art={item.art} /></button>)}</div>
    <div className={"bowl-drop-glow " + (over ? "over" : "")} aria-hidden="true" />
    {hoverNote && <div id="intro-hover-note" className="packet-hover-note" role="status" key={hoverNote.id}>{hoverNote.text}</div>}
    {notice && <div className="sr-only" role="status">{notice}</div>}
  </section>;
}
