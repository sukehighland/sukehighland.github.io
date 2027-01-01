// Authentic Helena (My Chemical Romance) drum chart - 126 BPM
window.HelenaChart = (function () {
  const BPM = 126;
  const BEAT_SEC = 60 / BPM;
  const SIXTEENTH_SEC = BEAT_SEC / 4; // 119.0476 ms
  const SONG_START_SEC = 3.82;

  const PAD_INFO = {
    hh:    { lane: 0, color: "#2563eb" },
    crash: { lane: 0, color: "#ef4444" },
    kick:  { lane: 1, color: "#facc15" },
    snare: { lane: 2, color: "#5eead4" },
    ride:  { lane: 3, color: "#f97316" },
    tom:   { lane: 3, color: "#c084fc" },
    floor: { lane: 3, color: "#a855f7" }
  };

  const SECTIONS = [
    { start: 3.82,  end: 19.0,  label: "Intro",         pattern: "intro" },
    { start: 19.0,  end: 34.3,  label: "Verse 1",       pattern: "verseHH" },
    { start: 34.3,  end: 49.5,  label: "Pre-Chorus 1",  pattern: "verseRide" },
    { start: 49.5,  end: 57.1,  label: "Chorus 1",      pattern: "chorusHalf" },
    { start: 57.1,  end: 64.8,  label: "So Long 1",     pattern: "chorusCrash" },
    { start: 64.8,  end: 80.0,  label: "Verse 2",       pattern: "verseHH" },
    { start: 80.0,  end: 95.3,  label: "Pre-Chorus 2",  pattern: "verseRide" },
    { start: 95.3,  end: 110.5, label: "Chorus 2",      pattern: "chorusHalf" },
    { start: 110.5, end: 125.7, label: "So Long 2",     pattern: "chorusCrash" },
    { start: 125.7, end: 156.2, label: "Bridge",        pattern: "bridge" },
    { start: 156.2, end: 162.0, label: "Bridge Build",  pattern: "snareBuild" },
    { start: 162.0, end: 177.2, label: "Final Chorus",  pattern: "chorusHalf" },
    { start: 177.2, end: 193.0, label: "Final So Long", pattern: "chorusCrash" },
    { start: 193.0, end: 197.0, label: "Outro",         pattern: "outro" }
  ];

  const PATTERNS = {
    intro: [
      { hh: "x---x---x---x---", snare: "----------------", kick: "----------------" },
      { hh: "x---x---x---x---", snare: "------------o---", kick: "----------------" },
      { hh: "x---x---x---x---", snare: "----------------", kick: "----------------" },
      { hh: "x---x---x-------", snare: "--o---------o-o-", kick: "o---------------" }
    ],
    verseHH: [
      { crash: "x---------------", hh: "--x-x-x-x-x-x-x-", snare: "--o---o---o---o-", kick: "o---o---o---o---" },
      { hh: "x-x-x-x-x-x-x-x-", snare: "--o---o---o-o-o-", kick: "o---o---o---o---" },
      { hh: "x-x-x-x-x-x-x-x-", snare: "--o---o---o---o-", kick: "o---o---o---o---" },
      { hh: "x-x-x-x-x-------", snare: "--o---o-o-o-o-o-", kick: "o---o-----------" }
    ],
    verseRide: [
      { crash: "x---------------", ride: "--x-x-x-x-x-x-x-", snare: "--o---o---o---o-", kick: "o---o---o---o---" },
      { ride: "x-x-x-x-x-x-x-x-", snare: "--o---o---o---o-", kick: "o---o---o---o---" },
      { ride: "x-x-x-x-x-x-x-x-", snare: "--o---o---o---o-", kick: "o---o---o---o---" },
      { ride: "x-x-x-x---------", snare: "--o---o-o-o-o-o-", kick: "o---o-----------" }
    ],
    chorusHalf: [
      { crash: "x---------------", ride: "----x---x---x---", snare: "--------o-------", kick: "o-----o-------o-" },
      { ride: "x---x-----------", crash: "--------x---x---", snare: "--------o-o-o---", kick: "o-----o-------o-" },
      { crash: "x---------------", ride: "----x---x---x---", snare: "--------o-------", kick: "o-----o-------o-" },
      { ride: "x---x---x-------", snare: "--------o-o-o-o-", kick: "o-----o---------" }
    ],
    chorusCrash: [
      { crash: "x---x---x---x---", snare: "--------o---o---", kick: "o---o---o---o---" },
      { crash: "x---x---x---x---", snare: "--------o---o---", kick: "o---o---o---o---" },
      { crash: "x---x---x---x---", snare: "--------o---o---", kick: "o---o---o---o---" },
      { crash: "x---x---x-------", snare: "--------o-o-o-o-", kick: "o---o-----------" }
    ],
    bridge: [
      { tom: "-o-----o-o------", floor: "o---o---o---o---", snare: "----o-------o---", kick: "o---o---o---o---" },
      { tom: "-o-----o-o------", floor: "o---o---o---o---", snare: "----o-------o---", kick: "o---o---o---o---" },
      { tom: "-o-----o-o------", floor: "o---o---o---o---", snare: "----o-------o---", kick: "o---o---o---o---" },
      { crash: "------------x---", floor: "o---o---o-------", snare: "----o---o-o-o-o-", kick: "o---o-----------" }
    ],
    snareBuild: [
      { snare: "o-o-o-o-o-o-o-o-", kick: "o---o---o---o---" }
    ],
    outro: [
      { crash: "x---------------", kick: "o---------------" }
    ]
  };

  function buildNotes() {
    const notes = [];
    let barNum = 0;
    const totalBars = Math.ceil((197.0 - SONG_START_SEC) / (BEAT_SEC * 4));
    for (let b = 0; b < totalBars; b++) {
      const barStart = SONG_START_SEC + b * (BEAT_SEC * 4);
      const sec = SECTIONS.find(s => barStart >= s.start && barStart < s.end);
      if (!sec) continue;
      const patBars = PATTERNS[sec.pattern];
      if (!patBars) continue;
      const barObj = patBars[barNum % patBars.length];
      barNum++;

      for (let step = 0; step < 16; step++) {
        const noteTime = barStart + step * SIXTEENTH_SEC;
        Object.keys(barObj).forEach(pad => {
          if (barObj[pad][step] && barObj[pad][step] !== "-") {
            const info = PAD_INFO[pad];
            notes.push({
              id: `${b}_${step}_${pad}`,
              time: noteTime,
              pad,
              lane: info.lane,
              color: info.color,
              section: sec.label,
              state: "pending"
            });
          }
        });
      }
    }
    return notes.sort((a, b) => a.time - b.time);
  }

  return { BPM, BEAT_SEC, SIXTEENTH_SEC, SONG_START_SEC, PAD_INFO, SECTIONS, buildNotes };
})();
