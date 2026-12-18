// Frequent Workouts: Tendon set. Adds tendon-loading exercises to the library without touching saved progress.
'use strict';
(function () {
  if (typeof LIB === 'undefined' || typeof REGIONS === 'undefined') return;
  REGIONS.tendon = 'Tendon';
  const T = [
    ['isoer', 'Isometric external rotation hold', 'tendon', 'load', [10, 30, 2], 'Elbow bent 90° and tucked at your side, band or cable at waist height. Rotate out and hold the end position. Smooth, steady tension.', 'sec'],
    ['nordic', 'Nordic hamstring curl', 'tendon', 'body', [0, 5, 3], 'Feet anchored, body straight from knees to head. Lower forward as slowly as you can, catch yourself with your hands, and push back up.'],
    ['nordicslide', 'Towel heel slide curl', 'tendon', 'body', [0, 8, 3], 'Lie back with heels on a towel or in socks. Bridge up, then slowly slide your heels out and pull them back. No anchor needed.'],
    ['isocalf', 'Isometric calf hold', 'tendon', 'load', [40, 30, 4], 'Rise to the top of a calf raise and hold still. Keep your weight over the big toe.', 'sec'],
    ['isoext', 'Isometric leg extension hold', 'tendon', 'load', [40, 20, 4], 'Hold the knee at about 70% effort for 20 seconds. Steady, no bouncing.', 'sec'],
    ['heeldrop', 'Slow heel drop', 'tendon', 'body', [0, 12, 3], 'Rise on both feet, shift to one, and lower over 3-4 seconds.'],
    ['wristext', 'Slow wrist extension', 'tendon', 'load', [10, 12, 3], 'Forearm supported, palm down. 3 seconds up, 3 seconds down.'],
    ['wristflex', 'Slow wrist curl', 'tendon', 'load', [10, 12, 3], 'Forearm supported, palm up. 3 seconds up, 3 seconds down.'],
    ['tyler', 'Tyler twist (flexbar)', 'tendon', 'body', [0, 15, 3], 'Twist the bar, hold it, then untwist slowly toward the outside of the elbow.'],
    ['imtp', 'Isometric mid-thigh pull', 'tendon', 'load', [0, 6, 3], 'Bar fixed in a rack at mid-thigh. Build force over 2 seconds, then pull hard and hold.', 'sec'],
  ];
  for (const [id, n, g, k, d, cue, u] of T) if (!LIB.some(e => e.id === id)) LIB.push({ id, n, g, k, d, cue, u });
  if (typeof FEATURED !== 'undefined' && Array.isArray(FEATURED) && !FEATURED.includes('nordic')) FEATURED.push('nordic');
  if (typeof render === 'function') render();
})();
