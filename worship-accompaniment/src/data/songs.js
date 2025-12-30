export const SONGS = [
  {
    id: 1,
    title: "Amazing Grace",
    key: "C",
    bpm: 100,
    chords: [
      { chord: "C", beats: 4 },
      { chord: "F", beats: 2 },
      { chord: "C", beats: 2 },
      { chord: "C", beats: 4 },
      { chord: "G", beats: 4 },
      { chord: "C", beats: 4 },
      { chord: "F", beats: 2 },
      { chord: "C", beats: 2 },
      { chord: "C", beats: 2 },
      { chord: "G", beats: 2 },
      { chord: "C", beats: 4 }
    ]
  },
  {
    id: 2,
    title: "Way Maker",
    key: "G",
    bpm: 68,
    chords: [
      { chord: "C", beats: 4 },
      { chord: "G", beats: 4 },
      { chord: "D", beats: 4 },
      { chord: "Em", beats: 4 }
    ]
  },
  {
    id: 3,
    title: "Goodness of God",
    key: "G", // Simplified to G for MVP without complex flats logic in default map
    bpm: 70,
    chords: [
        { chord: "G", beats: 4 },
        { chord: "C", beats: 4 },
        { chord: "G", beats: 4 },
        { chord: "D", beats: 4 }
    ]
  }
];
