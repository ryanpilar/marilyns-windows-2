import { useEffect, useRef, useState } from "react";
import {
  rail, rod, rearOffset, stileDepth, clipHalfHeight,
  spacing, halfBlade, rearPin, pinAt, tiltAngle, radians,
  wheel, pitch, rackTip, rackRoot, halfRoot, halfTip, rackTravel,
} from "./shutterKinematics";

const baseHeight = 192;
const minWidth = 222;
const maxHeight = 360;
// Draw past the crop so the moving links and sloping blades never end in view.
const rows = Array.from({ length: Math.ceil(maxHeight / spacing) + 1 }, (_, i) => i * spacing);
const continuous = [-spacing, ...rows];
const slope = .16;
const depthX = .86;
const depthY = .32;
const endPlane = `matrix(${depthX} ${-depthY} 0 1 0 0)`;
const gearOffset = 58;

function project(depth, y) {
  return `translate(${depthX * depth} ${y - depthY * depth})`;
}

// Look down the length of the shutter from the right. The front edge comes
// towards us and to the left. All the hardware lives in this same projection.
function bladeAt(angle) {
  const sin = Math.sin(angle * radians);
  const cos = Math.cos(angle * radians);
  const x = -depthX * cos;
  const y = depthY * cos - sin;
  const normal = -depthY * sin - cos;
  // The section is a tapered ellipse with a rounded rim at each tip.
  // Project its actual thickness, including when we look straight along it.
  const radius = Math.hypot(halfBlade * y, 3.5 * normal);
  const rim = Math.hypot(1, depthY);
  const extent = radius + 2 * rim;
  // Where the long edges are tangent to the elliptical end. These points
  // move from one tip to the other as the slat turns through the sightline.
  const offset = (halfBlade ** 2 * x * y + 3.5 ** 2 * depthX * sin * normal) / radius
    - 2 * depthX * depthY / rim;
  return { y: halfBlade * y, extent, angle, offset };
}

function Glass({ width, height }) {
  return (
    <g stroke="none">
      <rect width={width} height={height} fill="#fffdf9" />
      <path d="M18 64l45-56M31 71l37-46M80 198l63-79M99 196l47-59"
        stroke="#d5cfc3" strokeWidth="2.6" />
    </g>
  );
}

function Louvre({ blade, end, left }) {
  const { y, extent, angle, offset } = blade;
  const face = `M${left} ${-extent}H${end - offset}L${end + offset} ${extent}H${left}Z`;
  return (
    <g>
      <path d={face} fill="#d7c9b7" />
      <path d={face} fill="#e9e0d2" opacity={Math.max(0, Math.min(1, (y + 10) / 17))} stroke="none" />
      <path d={`M${left} ${-extent + 3.2}H${end - offset}`} stroke="#fffdf9" strokeWidth="3.5" />
      <path d={`M${left} ${extent - 3.2}H${end + offset}`} stroke="#c4b198" strokeWidth="3.5" />
      <g transform={`translate(${end} 0) ${endPlane} rotate(${angle})`}>
        <ellipse rx={halfBlade} ry="3.5" strokeWidth="7.6" />
        <ellipse rx={halfBlade} ry="3.5" strokeWidth="4" fill="#cbbba5" stroke="#cbbba5" />
        <circle r="4.6" fill="#f6f2ea" />
        <circle r="2.1" fill="currentColor" stroke="none" />
      </g>
    </g>
  );
}

// The clips and the louvre ends share a side plane. The fixed part of a
// clip slides with the bar while the pin in its eye turns with the blade.
function TiltBar({ angle, rear = false }) {
  const joint = pinAt(angle, rear ? rearPin : -halfBlade);
  const offset = rear ? rearOffset : -rod.offset;
  return (
    <g transform={project(joint.depth, joint.height)}>
      <g transform={endPlane}>
        {(rear ? continuous : rows).map(row => (
          <g key={row} transform={`translate(0 ${row})`}>
            <g transform={rear ? undefined : "scale(-1 1)"}>
              <path d={`M0 -4L${Math.abs(offset)} ${-clipHalfHeight}V${clipHalfHeight}L0 4a4 4 0 0 1 0 -8Z`} fill="#d2bda3" />
              <path d="M2 -2L10 -3.5" stroke="#fffdf9" strokeWidth="1.5" />
            </g>
            <circle r="3.4" fill="#f6f2ea" strokeWidth="1.4" />
            <path d="M-1.5 0H1.5" transform={`rotate(${angle})`} />
          </g>
        ))}
      </g>
      <g transform={project(offset, 0)}>
        {rear ? <RearChannel /> : <CentreRod />}
      </g>
    </g>
  );
}

function RearChannel() {
  return (
    <g>
      <path d="M0 450V-110H11V450Z" fill="#c7b69f" />
      <path d="M5 450V-110H11V450" fill="#f4eee2" />
      {continuous.map(row => (
        <g key={row} transform={`translate(0 ${row})`}>
          <path d="M0 -6H9V6H0Z" fill="#e4d5c0" />
          <path d="M5 -5V5" strokeWidth="1.3" />
        </g>
      ))}
    </g>
  );
}

function CentreRod() {
  const top = -rod.capHeight;
  const back = `L${-rod.halfWidth} ${top}H${rod.halfWidth}`;
  return (
    <g>
      <path d={`M-17 450V-14${back}V450Z`} fill="#c7b59d" />
      <path d="M-17 450V-14Q-13 -11 -7 -13V450" fill="#f6f2ea" />
      <path d={`M-7 -13Q-13 -11 -17 -14${back}Z`} fill="#fffdf9" />
      <path d="M-13 -9V450" stroke="#fffdf9" strokeWidth="3" />
      {rows.map(row => (
        <path key={row} transform={`translate(0 ${row})`}
          d="M0 -5L4 -7V5L0 7Z" fill="#ad9577" strokeWidth="1.2" />
      ))}
    </g>
  );
}

const pinion = wheel.map(([x, y]) => `${x.toFixed(3)},${y.toFixed(3)}`).join(" ");
const rack = Array.from({ length: 52 }, (_, index) => {
  const y = (index - 7.5) * pitch;
  return `V${y - halfRoot}L${rackTip} ${y - halfTip}V${y + halfTip}L${rackRoot} ${y + halfRoot}`;
}).join("");

// The bearing is stationary. The same keyed shaft seen on the louvre
// continues through it to the centre of the pinion inside the stile.
function DrivePin({ angle }) {
  return (
    <g>
      <path d="M0 -4H30V4H0Z" fill="#bea688" />
      <path d="M0 -2H30" stroke="#f8f1e6" strokeWidth="1.5" />
      <path d="M10 -8H15A6 8 0 0 1 15 8H10Z" fill="#b6a288" />
      <ellipse cx="10" rx="5" ry="8" fill="#e3d6c4" />
      <path d="M0 -4H10A3 4 0 0 1 10 4H0Z" fill="#c7ad8c" strokeWidth="1.4" />
      <g transform={endPlane}>
        <circle r="5.5" fill="#f6f2ea" />
        <rect x="-3.7" y="-1.9" width="7.4" height="3.8" rx=".6"
          fill="#997957" strokeWidth=".9" transform={`rotate(${angle})`} />
      </g>
    </g>
  );
}

function GearCutaway({ angle }) {
  const travel = rackTravel(angle);
  return (
    <g>
      <defs>
        <g id="shutter-pinion" strokeWidth="1.35">
          <polygon points={pinion} fill="#e4c49d" strokeWidth="1.1" />
          <circle r="12.6" fill="#c4a37b" />
          <circle r="10" fill="#f6f2ea" />
          <rect x="-5" y="-2.8" width="10" height="5.6" rx="1" fill="#a68561" />
          <path d="M-8 0H-10" />
        </g>
      </defs>
      <g transform="translate(-16 0)">
        <rect y="-160" width="140" height="610" fill="#f6f2ea" fillOpacity=".58" />
        <path d="M5 -160V450" stroke="#c4b49d" strokeWidth="4" />
        <path d="M9 -160V450" strokeWidth="1" />
      </g>
      {rows.map(y => (
        <g key={y} transform={`translate(0 ${y})`}><DrivePin angle={angle} /></g>
      ))}
      <g transform={`translate(${gearOffset} 0) ${endPlane}`}>
        <path d="M-39 -80V450H39V-80Z" fill="#e8e2d6" />
        <path d="M-35 -80V450H35V-80Z" fill="#cabda9" />
        <path d="M-31 -80V450H31V-80Z" fill="#8f816e" />
        {[-1, 1].map(side => (
          <g key={side} transform={`translate(0 ${side * travel}) scale(${side} 1)`}>
            <path d={`M30 -90H${rackRoot}${rack}V450H30Z`} fill="#eddbc2" strokeWidth="1.1" />
            <path d="M27 -90V450" stroke="#fff6e5" strokeWidth="2" />
            <rect x="16" y={side === 1 ? 19 : 110} width="8" height="7" rx="1" fill="#f4e8d8" />
          </g>
        ))}
        {rows.map(y => (
          <use key={y} href="#shutter-pinion" transform={`translate(0 ${y}) rotate(${angle})`} />
        ))}
      </g>
    </g>
  );
}

function TopRail() {
  // The front face is ahead of the blade. Its arched pocket takes the
  // back of the rod as the top clip rises to the bottom of the rail.
  const r = rail.pocketRadius;
  const spring = r - rail.pocketHeight;
  return (
    <g transform={project(rail.face, rail.bottom)}>
      <path d="M-500 -160H500V0H-500Z" fill="#f0ece3" />
      <path d="M-500 -4H500" stroke="#cfbfaa" strokeWidth="4" />
      <path d={`M${-r} 0V${spring}a${r} ${r} 0 0 1 ${2 * r} 0V0Z`} fill="#bda98e" />
      <path d={`M${-r + rail.pocketDepth * depthX} 0V-7a7 7 0 0 1 13 -2V0Z`} fill="#978267" stroke="none" />
    </g>
  );
}

function PivotStile() {
  return (
    <g>
      <path d={`M-24 -160V450H${stileDepth * depthX}V-160Z`} fill="#f6f2ea" fillOpacity=".63" />
      <path d="M-24 -160V450H-15V-160Z" fill="#f6f2ea" />
      <path d="M9 -160V450" stroke="#c6b49c" strokeWidth="3" />
      {rows.map(y => (
        <g key={y} transform={`translate(0 ${y}) ${endPlane}`}>
          <circle r="7.3" fill="#d4c3ad" />
          <circle r="4" fill="#fffdf9" />
        </g>
      ))}
    </g>
  );
}

function Mechanism({ type, angle, width, height }) {
  const front = type === "front";
  const geared = type === "geared";
  const blade = bladeAt(angle);
  const centre = front ? width / 2 + 29 : width - (geared ? 98 : 55);
  const end = front ? width - centre - 11 : 0;
  // Frame the top rail in the front view and align the pivots in
  // the two side views, allowing for the slope along the drive pins.
  const top = front ? 67 : 30 - (geared ? gearOffset * slope : 0);
  return (
    <svg width={width} height={height} overflow="hidden" strokeLinecap="round">
      <Glass width={width} height={height} />
      <g transform={`matrix(1 ${slope} 0 1 ${centre} ${top})`}>
        {(front ? rows : continuous).map(y => (
          <g key={y} transform={`translate(0 ${y})`}>
            <Louvre blade={blade} end={end} left={-width} />
          </g>
        ))}
        {front && (
          <>
            <TopRail />
            <g transform={`translate(${end} 0)`}><PivotStile /></g>
            <TiltBar angle={angle} />
          </>
        )}
        {type === "rear" && (
          <>
            <PivotStile />
            <TiltBar angle={angle} rear />
          </>
        )}
        {geared && <GearCutaway angle={angle} />}
      </g>
    </svg>
  );
}

const rest = 43;

export default function ShutterMechanism({ type, active }) {
  const drawing = useRef(null);
  const [aspect, setAspect] = useState(360 / baseHeight);
  const [angle, setAngle] = useState(rest);

  // Extend the louvres across wide drawers while keeping more pivots visible.
  const wideHeight = Math.max(128, Math.min(baseHeight, 640 / aspect));
  // Narrow cards reveal more rows at the same scale.
  const viewHeight = Math.min(maxHeight, Math.max(wideHeight, minWidth / aspect));
  const width = Math.max(minWidth, viewHeight * aspect);

  useEffect(() => {
    if (!window.ResizeObserver) return;
    const size = new ResizeObserver(([{ contentRect }]) => {
      if (contentRect.width && contentRect.height) {
        setAspect(contentRect.width / contentRect.height);
      }
    });
    size.observe(drawing.current);
    return () => size.disconnect();
  }, []);

  useEffect(() => {
    if (!active || !window.IntersectionObserver || !window.matchMedia) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame;
    let start;
    let visible = false;
    let disposed = false;
    function tick(time) {
      if (start === undefined) start = time;
      // A measured stroke from closed to open, with a pause at each end.
      const wave = Math.cos(Math.max(0, time - start - 180) * 2 * Math.PI / 5300);
      frame = requestAnimationFrame(tick);
      setAngle(tiltAngle(type, (1 - Math.sin(wave * Math.PI / 2)) / 2));
    }
    function play() {
      cancelAnimationFrame(frame);
      if (motion.matches) setAngle(rest);
      else if (visible) frame = requestAnimationFrame(tick);
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (disposed) return;
      visible = entry.isIntersecting;
      play();
    });
    observer.observe(drawing.current);
    motion.addEventListener?.("change", play);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      motion.removeEventListener?.("change", play);
    };
  }, [active, type]);

  return (
    <span ref={drawing} className="shutter-mechanism" data-mechanism={type}>
      <svg viewBox={`0 0 ${width} ${viewHeight}`} preserveAspectRatio="xMidYMin meet" width="100%" height="100%"
        fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round">
        <Mechanism type={type} angle={angle} width={width} height={viewHeight} />
      </svg>
    </span>
  );
}
