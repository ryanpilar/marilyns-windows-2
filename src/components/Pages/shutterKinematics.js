// The louvres rotate about parallel, fixed axes. In each end view, positive
// depth points towards the glass and positive height points down the shutter.
export const spacing = 68;
export const halfBlade = 37;
export const rearPin = 33;
export const closedAngle = 74;
// End-view dimensions in drawing units, relative to the top pivot.
export const rail = { face: -28, bottom: -42.5, pocketDepth: 8, pocketHeight: 17, pocketRadius: 10 };
export const rod = { offset: 13, capHeight: 19, halfWidth: 5 };
export const rearOffset = 11;
export const stileDepth = 14;
export const clipHalfHeight = 6;
export const radians = Math.PI / 180;

// Equal pin spacing on the bar and stile makes each pair of blades a
// parallelogram. The front bar drives the tips. The rear bar follows them.
export function tiltAngle(type, openness) {
  const closing = 1 - openness;
  if (type !== "front") return closing * closedAngle;
  const lift = closing * halfBlade * Math.sin(closedAngle * radians);
  return Math.asin(lift / halfBlade) / radians;
}

export function pinAt(angle, distance) {
  return { depth: distance * Math.cos(angle * radians), height: distance * Math.sin(angle * radians) };
}

// Seven rack pitches per louvre. The even tooth count lets the two racks
// mesh in opposite directions with the same phase at every pivot.
const teeth = 12;
export const pitch = spacing / 7;
const pressure = 25 * radians;
const moduleSize = pitch / Math.PI;
const radius = moduleSize * teeth / 2;
const base = radius * Math.cos(pressure);
const tip = radius + moduleSize;
const root = radius - 1.25 * moduleSize;
const roll = Math.sqrt((tip / base) ** 2 - 1);
const halfBase = Math.PI / (2 * teeth) + Math.tan(pressure) - pressure;

// Sample one involute flank from the base circle to the tip, then mirror it.
const flank = [[root, halfBase], ...Array.from({ length: 11 }, (_, i) => {
  const t = roll * i / 10;
  return [base * Math.hypot(1, t), halfBase - (t - Math.atan(t))];
})];
const tooth = [...flank.map(([r, a]) => [r, -a]), [tip, 0], ...flank.slice().reverse()];
export const wheel = Array.from({ length: teeth }, (_, i) => tooth.map(([r, a]) => {
  const t = i * 2 * Math.PI / teeth + a;
  return [r * Math.cos(t), r * Math.sin(t)];
})).flat();

export const rackTip = radius - moduleSize;
export const rackRoot = radius + 1.25 * moduleSize;
const rackHalf = x => pitch / 4 + (x - radius) * Math.tan(pressure);
export const halfRoot = rackHalf(rackRoot);
export const halfTip = rackHalf(rackTip);

export const rackTravel = angle => radius * angle * radians;
