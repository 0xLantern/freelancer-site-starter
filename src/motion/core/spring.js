/**
 * Springs for GSAP, described the way designers do: `response` (seconds to reach the target)
 * and `dampingRatio` (1 = no overshoot, below 1 = bouncy). Returns `{ duration, ease }` to
 * spread into a tween: the ease is the spring's exact step response, the duration is when it
 * stays within 0.1% of the target.
 */

const SETTLE_EPSILON = 0.001;

function position(t, dampingRatio, omega) {
  if (dampingRatio >= 1) return 1 - (1 + omega * t) * Math.exp(-omega * t);
  const damped = omega * Math.sqrt(1 - dampingRatio * dampingRatio);
  const envelope = Math.exp(-dampingRatio * omega * t);
  return 1 - envelope * (Math.cos(damped * t) + ((dampingRatio * omega) / damped) * Math.sin(damped * t));
}

function settleTime(dampingRatio, omega) {
  // Critically damped: (1 + x)e^-x = 0.001 at x ~ 9.23. Under-damped: the envelope decides.
  if (dampingRatio >= 1) return 9.23 / omega;
  return -Math.log(SETTLE_EPSILON) / (dampingRatio * omega);
}

export function spring({ response = 0.35, dampingRatio = 1 } = {}) {
  const omega = (2 * Math.PI) / response;
  const duration = settleTime(dampingRatio, omega);
  return {
    duration,
    ease: (progress) => (progress >= 1 ? 1 : position(progress * duration, dampingRatio, omega)),
  };
}
