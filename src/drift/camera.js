// The camera for drifting. It turns with the way the car travels, so the corner stays in view and the angle of the car is easy to read.
export const VIEW = { back: 6.8, up: 2.3, side: 0.95, quick: 4.5, shake: 0.5 }; // side: 0 behind the car's nose, 1 behind the way it travels. quick: how fast it follows a change of angle. shake: how much the limiter shakes it
const { sin, cos, exp, min, atan2 } = Math, wrap = a => atan2(sin(a), cos(a));

export function makeDriftCamera(camera) {
  let yaw = null, spin = 0, wide = 58, look = 0, time = 0, rough = 0;
  return { reset() { yaw = null; },
    update(c, at, seconds, limiter = false) { // at: where the car is drawn
      const want = c.h + (c.spun ? sin(c.b) * c.spun / sin(c.spun) : c.b) * (1 - VIEW.side), q = VIEW.quick, fast = min(c.race ? 1.8 : 1, Math.abs(c.v) / 35), hold = 1 - min(1, Math.abs(c.whirl || 0) / 0.6); /* in a donut the camera stays and the car turns in front of it */ if (yaw === null) { yaw = want; spin = look = 0; }
      for (let left = min(seconds, 0.1); left > 1e-6; left -= 1 / 120) { const dt = min(left, 1 / 120); spin += (q * q * wrap(want - yaw) * hold + 2 * q * (c.r - c.turn - spin)) * dt; yaw += spin * dt; } // a soft spring that already turns with the corner, so it does not hang behind
      const far = VIEW.back + fast; camera.position.set(at.x - sin(yaw) * far, at.y + VIEW.up, at.z - cos(yaw) * far);
      camera.up.set(0, 1, 0); look += (wrap(c.h - yaw) * hold - look) * (1 - exp(-8 * seconds)); camera.lookAt(at.x + sin(yaw + look) * 3, at.y + 0.9, at.z + cos(yaw + look) * 3); // towards where the car goes
      time += seconds; rough += (limiter - rough) * (1 - exp(-12 * seconds)); const s = 0.012 * rough * VIEW.shake; camera.position.y += s * sin(time * 88); camera.position.x += s * 0.6 * sin(time * 71); camera.rotateZ(s * 0.25 * sin(time * 63)); // at about the beat of the limiter
      wide += (58 + 10 * fast - wide) * (1 - exp(-4 * seconds)); camera.fov = wide; camera.updateProjectionMatrix();
    } };
}
