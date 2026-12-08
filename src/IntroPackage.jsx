import React, { useId, useMemo, useRef, useEffect } from "react";
const pressureMap = (() => {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d"), pixels = ctx.createImageData(128, 128);
  for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
    const dx = (x + 0.5) / 64 - 1, dy = (y + 0.5) / 64 - 1, r = Math.hypot(dx, dy);
    const weight = r < 1 ? Math.pow(1 - r * r, 3) : 0, index = (y * 128 + x) * 4;
    pixels.data[index] = 128 + dx * weight * 120;
    pixels.data[index + 1] = 128 + dy * weight * 120;
    pixels.data[index + 2] = 128;
    pixels.data[index + 3] = 255;
  }
  ctx.putImageData(pixels, 0, 0);
  return canvas.toDataURL();
})();
const markupCache = /* @__PURE__ */ new WeakMap();
function IntroPackage({ art }) {
  const instance = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const host = useRef(null), settle = useRef(null), frame = useRef(null), dents = useRef([{ amount: 0, target: 0, point: null }, { amount: 0, target: 0, point: null }]), pending = useRef(null);
  useEffect(() => () => {
    clearTimeout(settle.current);
    cancelAnimationFrame(frame.current);
  }, []);
  const markup = useMemo(() => {
    const cached = markupCache.get(art);
    if (cached) return cached.replaceAll("PACKET_INSTANCE", instance);
    const prefix = "PACKET_INSTANCE";
    let svg = art.markup.replace(/<\?xml[\s\S]*?\?>/g, "").replace(/<title\b[^>]*>[\s\S]*?<\/title>/gi, "").replace(/\s+title="[^"]*"/gi, "");
    const ids = [...svg.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
    for (const id of ids) {
      const unique = `packet-${prefix}-${id}`;
      svg = svg.split(`id="${id}"`).join(`id="${unique}"`).split(`url(#${id})`).join(`url(#${unique})`).split(`href="#${id}"`).join(`href="#${unique}"`);
    }
    const view = svg.match(/viewBox="([^"]+)"/)[1].trim().split(/[\s,]+/).map(Number);
    const [x, y, w, h] = view, filterId = `pressure-${prefix}`;
    const makeFilter = (filterId2) => `<filter id="${filterId2}" x="${x - w * 0.1}" y="${y - h * 0.1}" width="${w * 1.2}" height="${h * 1.2}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feFlood flood-color="rgb(128,128,128)" result="neutral"/><feImage class="pressure-map" href="${pressureMap}" x="0" y="0" width="1" height="1" result="patch"/><feComposite in="patch" in2="neutral" operator="over" result="raw-field"/><feGaussianBlur in="raw-field" stdDeviation="${Math.min(w, h) * 0.022}" edgeMode="duplicate" result="field"/><feDisplacementMap class="pressure-displacement" in="SourceGraphic" in2="field" scale="0" xChannelSelector="R" yChannelSelector="G"/></filter>`;
    const template = svg.replace(/(<svg\b[^>]*>)/, `$1<defs>${makeFilter(filterId + "-0")}${makeFilter(filterId + "-1")}</defs><g class="packet-pressure" data-pressure-filter="${filterId}-0"><g class="packet-pressure" data-pressure-filter="${filterId}-1">`).replace(/<\/svg>\s*$/, "</g></g></svg>");
    markupCache.set(art, template);
    return template.replaceAll("PACKET_INSTANCE", instance);
  }, [art, instance]);
  function run() {
    if (frame.current !== null) return;
    let last;
    function tick(now) {
      const dt = last === void 0 ? 1 / 60 : Math.min((now - last) / 1e3, 0.05);
      last = now;
      const groups = host.current?.querySelectorAll(".packet-pressure");
      if (!groups?.length) {
        frame.current = null;
        return;
      }
      if (pending.current) {
        const free = dents.current.find((d) => d.amount < 0.3);
        if (free) {
          free.amount = 0;
          free.point = pending.current.point;
          free.target = pending.current.strength;
          pending.current = null;
        }
      }
      let moving = false;
      dents.current.forEach((dent, i) => {
        const group = groups[i], filter = host.current.querySelector(`[id="${group.dataset.pressureFilter}"]`);
        const patch = filter.querySelector(".pressure-map"), displacement = filter.querySelector(".pressure-displacement");
        const rate = dent.target > dent.amount ? 3.4 : 3;
        dent.amount += (dent.target - dent.amount) * (1 - Math.exp(-dt * rate));
        if (Math.abs(dent.target - dent.amount) < 0.08) dent.amount = dent.target;
        else moving = true;
        if (dent.point && dent.amount > 0) {
          const { x, y, radius } = dent.point;
          patch.setAttribute("x", String(x - radius));
          patch.setAttribute("y", String(y - radius));
          patch.setAttribute("width", String(radius * 2));
          patch.setAttribute("height", String(radius * 2));
          displacement.setAttribute("scale", dent.amount.toFixed(2));
          group.setAttribute("filter", `url(#${group.dataset.pressureFilter})`);
        } else group.removeAttribute("filter");
      });
      if (moving || pending.current) frame.current = requestAnimationFrame(tick);
      else frame.current = null;
    }
    frame.current = requestAnimationFrame(tick);
  }
  function relax() {
    clearTimeout(settle.current);
    pending.current = null;
    dents.current.forEach((d) => {
      d.target = 0;
    });
    run();
  }
  function respond(e, delay = 0) {
    if (e.buttons || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      relax();
      return;
    }
    const svg = host.current?.querySelector("svg"), matrix = svg?.getScreenCTM();
    if (!matrix) return;
    const point = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse());
    const box = svg.viewBox.baseVal, size = Math.min(box.width, box.height);
    const existing = dents.current.find((d) => d.target > 0);
    if (existing?.point && Math.hypot(existing.point.x - point.x, existing.point.y - point.y) < size * 0.045) return;
    relax();
    settle.current = setTimeout(() => {
      pending.current = { point: { x: point.x, y: point.y, radius: size * 0.46 }, strength: size * 0.26 };
      run();
    }, delay);
  }
  return <span
    ref={host}
    className="intro-package-art"
    aria-hidden="true"
    onPointerEnter={(e) => respond(e)}
    onPointerMove={(e) => respond(e, 140)}
    onPointerLeave={relax}
    onPointerDown={relax}
    onPointerCancel={relax}
    dangerouslySetInnerHTML={{ __html: markup }}
  />;
}
export default React.memo(IntroPackage);
