// Frequent Workouts: Morning set. Adds morning exercises to the library without touching saved progress.
'use strict';
(function () {
  if (typeof LIB === 'undefined' || typeof REGIONS === 'undefined') return;
  REGIONS.morning = 'Morning';
  const M = [
    ['wallsit', 'Wall sit', 'morning', 'body', [0, 45, 5], 'Back flat on the wall, knees about 90°. Hold 45 seconds, rest 60 to 90 seconds between holds.', 'sec'],
    ['bandstep', 'Band side step', 'morning', 'body', [0, 12, 3], 'Band above the knees, slight squat. Step sideways 12 steps each way without letting the knees cave in.'],
    ['xmarch', 'Cross-body march', 'morning', 'body', [0, 40, 3], 'March in place and touch each knee with the opposite hand. Stay tall and keep a steady rhythm.'],
    ['tcatch', 'Tennis ball wall catches (alternating hands)', 'morning', 'body', [0, 30, 3], 'Throw the ball off the wall with one hand and catch it with the other. Alternate every throw. Executive-function and attention drill.'],
    ['sled', 'Sled drag and push', 'morning', 'load', [45, 4, 4], 'Low, steady steps. Push for one pass, then drag backward for one pass. Start light and add weight gradually.'],
    ['hiprock', 'Hip rock', 'morning', 'body', [0, 60, 1], 'On your back, relaxed. Rock the hips gently with breathing deep and effort near zero.', 'sec'],
    ['heeltap', 'Heel taps', 'morning', 'body', [0, 60, 1], 'On your back, tap the heels lightly, slow and relaxed.', 'sec'],
    ['hipwig', 'Hip wiggle', 'morning', 'body', [0, 60, 1], 'On your back, wiggle the hips side to side in small easy motions.', 'sec'],
  ];
  for (const [id, n, g, k, d, cue, u] of M) if (!LIB.some(e => e.id === id)) LIB.push({ id, n, g, k, d, cue, u });
  if (typeof render === 'function') render();
})();
