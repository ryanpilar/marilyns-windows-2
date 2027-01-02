import {
  closedAngle, tiltAngle, pinAt, rearPin, halfBlade, radians, spacing,
  clipHalfHeight, rod, rail, rearOffset, stileDepth,
  rackTip, rackRoot, halfTip, halfRoot, pitch, rackTravel, wheel,
} from "./shutterKinematics";

test("the rod seats in the pocket and both bars clear the frame through the stroke", () => {
  const lift = halfBlade * Math.sin(closedAngle * radians);
  const pocketRoof = rail.bottom - rail.pocketHeight + rail.pocketRadius
    - Math.sqrt(rail.pocketRadius ** 2 - rod.halfWidth ** 2);
  const closed = pinAt(tiltAngle("front", 0), -halfBlade);
  expect(closed.depth - rod.offset).toBeGreaterThan(rail.face);
  expect(closed.height - rod.capHeight).toBeLessThan(rail.bottom);
  for (let i = 0; i <= 100; i++) {
    const open = i / 100;
    const angle = tiltAngle("front", open);
    const front = pinAt(angle, -halfBlade);
    const rear = pinAt(tiltAngle("rear", open), rearPin);
    expect(front.height).toBeCloseTo(-lift * (1 - open));
    expect(front.height - clipHalfHeight).toBeGreaterThan(rail.bottom);
    const back = front.depth - rod.offset;
    expect(back).toBeLessThan(rail.face + rail.pocketDepth);
    expect(front.height - rod.capHeight).toBeGreaterThan(pocketRoof);
    expect(rear.depth + rearOffset).toBeGreaterThan(stileDepth);
  }
});

// At a given height the rack is a piecewise linear boundary. Measure the
// closest approach of the rotating tooth flanks, independently on each side.
function rackEdge(y) {
  const d = Math.abs(y - pitch * (Math.floor(y / pitch) + .5));
  const fraction = Math.max(0, Math.min(1, (d - halfTip) / (halfRoot - halfTip)));
  return rackTip + fraction * (rackRoot - rackTip);
}

test("the teeth stay engaged with both racks through a complete tilt", () => {
  expect(spacing / pitch).toBeCloseTo(Math.round(spacing / pitch));
  for (let angle = 0; angle <= closedAngle; angle += .25) {
    const sin = Math.sin(angle * radians);
    const cos = Math.cos(angle * radians);
    let left = Infinity;
    let right = Infinity;
    for (const [x, y] of wheel) {
      const depth = x * cos - y * sin;
      const height = y * cos + x * sin;
      if (depth > 0) right = Math.min(right, rackEdge(height - rackTravel(angle)) - depth);
      else left = Math.min(left, rackEdge(height + rackTravel(angle)) + depth);
    }
    // Subpixel approximation tolerance for the sampled involute.
    expect(Math.min(left, right)).toBeGreaterThan(-.001);
    expect(Math.max(left, right)).toBeLessThan(.01);
  }
});
