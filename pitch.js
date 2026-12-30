// Switches for the mockups of "the Dim feels alive" and "the world moves". 0 = as the game is today, 1 = the new part. May change at any moment while playing.
export const PITCH = { dim: 1, nature: 1, people: 1 };
for (const k of new URLSearchParams(location.search).get('without')?.split(',') || []) PITCH[k] = 0;
