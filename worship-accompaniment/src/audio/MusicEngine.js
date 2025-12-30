import * as Tone from 'tone';

// Note mappings
const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

const CHORD_SHAPES = {
  '': [0, 4, 7], // Major
  'm': [0, 3, 7], // Minor
  '7': [0, 4, 7, 10], // Dominant 7
  'm7': [0, 3, 7, 10], // Minor 7
  'maj7': [0, 4, 7, 11], // Major 7
  'dim': [0, 3, 6], // Diminished
};

export class MusicEngine {
  constructor() {
    this.synth = null;
    this.bassSynth = null;
    this.bpm = 120;
    this.isPlaying = false;
    this.currentLoop = null;
    this.transpose = 0; // Semitones
    this.currentChordCallback = null;
  }

  async initialize() {
    await Tone.start();

    // PolySynth for chords
    this.synth = new Tone.PolySynth(Tone.Synth, {
      oscillator: {
        type: "triangle"
      },
      envelope: {
        attack: 0.05,
        decay: 0.1,
        sustain: 0.3,
        release: 1
      }
    }).toDestination();

    // Add some chorus for width
    const chorus = new Tone.Chorus(4, 2.5, 0.5).toDestination().start();
    this.synth.connect(chorus);

    // MonoSynth for bass
    this.bassSynth = new Tone.MembraneSynth().toDestination();

    Tone.Transport.bpm.value = this.bpm;
  }

  setBpm(bpm) {
    this.bpm = bpm;
    Tone.Transport.bpm.value = bpm;
  }

  setTranspose(semitones) {
    this.transpose = semitones;
  }

  setCallback(cb) {
    this.currentChordCallback = cb;
  }

  /**
   * Converts a chord string (e.g., "Am", "G/B") to frequencies
   */
  getNotesForChord(chordName, octave = 4) {
    if (!chordName) return [];

    // Handle slash chords simply (ignore bass note for now or handle separately)
    let root = chordName.split('/')[0];

    // Parse root and type
    let rootNote = "";
    let type = "";

    if (root.length > 1 && (root[1] === '#' || root[1] === 'b')) {
      rootNote = root.substring(0, 2);
      type = root.substring(2);
    } else {
      rootNote = root.substring(0, 1);
      type = root.substring(1);
    }

    // Normalize flats to sharps for simplicity
    if (rootNote.includes('b')) {
      const flatMap = {'Db':'C#', 'Eb':'D#', 'Gb':'F#', 'Ab':'G#', 'Bb':'A#'};
      rootNote = flatMap[rootNote] || rootNote;
    }

    const rootIndex = NOTES.indexOf(rootNote);
    if (rootIndex === -1) return [];

    // Transpose Root
    let transposedRootIndex = rootIndex + this.transpose;

    // Handle octave wrapping
    let currentOctave = octave;
    while (transposedRootIndex >= 12) {
        transposedRootIndex -= 12;
        currentOctave++;
    }
    while (transposedRootIndex < 0) {
        transposedRootIndex += 12;
        currentOctave--;
    }

    const shape = CHORD_SHAPES[type] || CHORD_SHAPES['']; // Default to Major if unknown

    return shape.map(interval => {
      let noteIndex = transposedRootIndex + interval;
      let noteOctave = currentOctave;
      while (noteIndex >= 12) {
        noteIndex -= 12;
        noteOctave++;
      }
      return NOTES[noteIndex] + noteOctave;
    });
  }

  playChordProgression(progression) {
    this.stop();

    // progression is array of { chord: "C", duration: "4n" }
    // but for simplicity let's assume simple array of chords, 1 bar each for now, or 4 beats
    // We will create a Sequence

    let currentTime = 0;

    // Create events for Tone.Part
    const events = [];

    progression.forEach((item, index) => {
        // item: { chord: "C", beats: 4 }
        events.push({
            time: `0:${index * (item.beats || 4) / 4}:0`, // Rough approximation for 4/4
            chord: item.chord,
            duration: item.beats || 4
        });
    });

    // Instead of complex Part, let's use a Loop with a pattern if we want a beat
    // Or just schedule events on Transport

    // Let's implement a simple 4/4 loop that advances through the chords
    let chordIndex = 0;

    this.currentLoop = new Tone.Loop((time) => {
        const item = progression[chordIndex];
        const notes = this.getNotesForChord(item.chord, 4);

        // Play chord
        this.synth.triggerAttackRelease(notes, "1n", time);

        // Play Bass (Root)
        const bassNote = notes[0].replace('4', '2'); // Drop 2 octaves
        this.bassSynth.triggerAttackRelease(bassNote, "4n", time);

        if (this.currentChordCallback) {
            Tone.Draw.schedule(() => {
                this.currentChordCallback(chordIndex);
            }, time);
        }

        chordIndex = (chordIndex + 1) % progression.length;
    }, "1n").start(0);

    Tone.Transport.start();
    this.isPlaying = true;
  }

  /**
   * More sophisticated playback allowing specific rhythm
   */
  playSong(songData) {
      this.stop();

      // songData.chords = [ { chord: "C", beats: 4 }, ... ]
      const { chords } = songData;
      let totalBeats = 0;

      // We will schedule each chord on the timeline
      chords.forEach((item, index) => {
         const startTime = totalBeats * (60 / this.bpm); // Time in seconds
         // However, Tone.Transport uses bars:beats:sixteenths.
         // Let's just use "seconds" relative to start, or beats.

         // We'll use a recursive callback or schedule once.
         // Scheduling once is better for performance.
      });

      // Let's stick to the Loop approach but handle variable lengths better.
      // We'll use Tone.Sequence or Part.

      const events = [];
      let currentBeat = 0;

      chords.forEach((item, i) => {
          events.push({
              time: `${Math.floor(currentBeat / 4)}:${currentBeat % 4}:0`,
              chord: item.chord,
              index: i
          });
          currentBeat += (item.beats || 4);
      });

      this.part = new Tone.Part((time, value) => {
          const notes = this.getNotesForChord(value.chord, 4);

          // Pattern: Play on beat 1
          this.synth.triggerAttackRelease(notes, "1m", time); // hold for a measure roughly

          // Bass pattern: Root on 1, 5th on 3?
          // Simple Root on 1
          if (notes.length > 0) {
            const bassNote = notes[0].substring(0, notes[0].length - 1) + "2";
            this.bassSynth.triggerAttackRelease(bassNote, "2n", time);
          }

          if (this.currentChordCallback) {
            Tone.Draw.schedule(() => {
                this.currentChordCallback(value.index);
            }, time);
          }

      }, events).start(0);

      this.part.loop = true;
      this.part.loopEnd = `${Math.floor(currentBeat / 4)}:${currentBeat % 4}:0`;

      Tone.Transport.start();
      this.isPlaying = true;
  }

  stop() {
    Tone.Transport.stop();
    Tone.Transport.cancel(); // Clear all scheduled events
    if (this.currentLoop) {
        this.currentLoop.dispose();
        this.currentLoop = null;
    }
    if (this.part) {
        this.part.dispose();
        this.part = null;
    }
    this.isPlaying = false;
  }
}
