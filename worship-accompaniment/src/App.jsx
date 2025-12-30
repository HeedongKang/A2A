import React, { useState, useEffect, useRef } from 'react';
import { Play, Square, SkipForward, SkipBack, Music2, Settings, Volume2, Plus, Minus } from 'lucide-react';
import { MusicEngine } from './audio/MusicEngine';
import { SONGS } from './data/songs';
import classNames from 'classnames';

function App() {
  const [engine] = useState(() => new MusicEngine());
  const [currentSong, setCurrentSong] = useState(SONGS[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentChordIndex, setCurrentChordIndex] = useState(-1);
  const [bpm, setBpm] = useState(currentSong.bpm);
  const [transpose, setTranspose] = useState(0);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Sync UI with Engine state
    engine.setCallback((index) => {
        setCurrentChordIndex(index);
    });
  }, [engine]);

  const handlePlay = async () => {
    if (!isReady) {
        await engine.initialize();
        setIsReady(true);
    }

    if (isPlaying) {
      engine.stop();
      setIsPlaying(false);
      setCurrentChordIndex(-1);
    } else {
      engine.setBpm(bpm);
      engine.setTranspose(transpose);
      engine.playSong(currentSong);
      setIsPlaying(true);
    }
  };

  const handleSongSelect = (song) => {
      if (isPlaying) handlePlay(); // Stop
      setCurrentSong(song);
      setBpm(song.bpm);
      setTranspose(0);
      setCurrentChordIndex(-1);
  };

  const handleBpmChange = (e) => {
      const newBpm = parseInt(e.target.value);
      setBpm(newBpm);
      if (isPlaying) engine.setBpm(newBpm);
  };

  const handleTranspose = (delta) => {
      const newTranspose = transpose + delta;
      setTranspose(newTranspose);
      if (isPlaying) engine.setTranspose(newTranspose);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans flex flex-col md:flex-row">
      {/* Sidebar - Song List */}
      <div className="w-full md:w-80 bg-gray-800 p-6 flex flex-col border-r border-gray-700">
        <div className="flex items-center gap-3 mb-8">
            <div className="p-2 bg-blue-600 rounded-lg">
                <Music2 size={24} />
            </div>
            <h1 className="text-xl font-bold tracking-wide">WorshipKey</h1>
        </div>

        <h2 className="text-gray-400 text-sm font-semibold uppercase tracking-wider mb-4">Library</h2>

        <div className="flex-1 overflow-y-auto space-y-2">
            {SONGS.map(song => (
                <button
                    key={song.id}
                    onClick={() => handleSongSelect(song)}
                    className={classNames(
                        "w-full text-left p-3 rounded-xl transition-all duration-200 flex items-center justify-between group",
                        currentSong.id === song.id
                            ? "bg-blue-600/20 text-blue-400 border border-blue-500/30"
                            : "hover:bg-gray-700 text-gray-300"
                    )}
                >
                    <span className="font-medium">{song.title}</span>
                    <span className="text-xs px-2 py-1 rounded-md bg-gray-800 text-gray-400 font-mono">
                        {song.key}
                    </span>
                </button>
            ))}
        </div>
      </div>

      {/* Main Content - Player */}
      <div className="flex-1 p-8 flex flex-col items-center justify-center relative overflow-hidden">
         {/* Background Decoration */}
         <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-20 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900 via-gray-900 to-gray-900"></div>

         <div className="z-10 w-full max-w-3xl space-y-12">

            {/* Song Info & Display */}
            <div className="text-center space-y-2">
                <h2 className="text-4xl font-bold text-white drop-shadow-lg">{currentSong.title}</h2>
                <p className="text-gray-400 text-lg">Key: {currentSong.key} {transpose !== 0 && `(${transpose > 0 ? '+' : ''}${transpose})`}</p>
            </div>

            {/* Chords Visualization */}
            <div className="relative h-48 bg-gray-800/50 rounded-2xl border border-gray-700 backdrop-blur-sm p-8 flex items-center justify-center overflow-hidden">
                <div className="flex items-center gap-8 transition-all duration-500 ease-in-out" style={{ transform: `translateX(0)` }}>
                    {/* Simplified View: Just show current, next */}
                    {currentSong.chords.map((chordObj, idx) => (
                        <div
                            key={idx}
                            className={classNames(
                                "transition-all duration-300 transform",
                                idx === currentChordIndex
                                    ? "scale-150 text-blue-400 opacity-100 font-bold text-5xl"
                                    : "scale-100 text-gray-600 opacity-40 text-3xl"
                            )}
                        >
                            {chordObj.chord}
                        </div>
                    ))}
                </div>
                {/* Active Indicator Overlay */}
                {/* A bit tricky to center the active one perfectly without complex carousel logic,
                    so for MVP we highlight the list. Better: Show BIG current chord. */}
            </div>

            <div className="text-center">
                 <p className="text-gray-500 uppercase text-xs tracking-widest mb-2">Current Chord</p>
                 <div className="text-7xl font-black text-transparent bg-clip-text bg-gradient-to-br from-blue-300 to-purple-400 h-24">
                     {currentChordIndex !== -1 ? currentSong.chords[currentChordIndex].chord : "-"}
                 </div>
            </div>

            {/* Controls */}
            <div className="bg-gray-800 rounded-3xl p-6 shadow-2xl border border-gray-700/50">
                <div className="flex flex-col gap-6">
                    {/* Top Row: Transpose & Volume/Settings */}
                    <div className="flex justify-between items-center px-4">
                        <div className="flex items-center gap-4 bg-gray-900/50 p-2 rounded-xl">
                            <span className="text-xs text-gray-400 uppercase font-bold ml-2">Key</span>
                            <div className="flex items-center gap-1">
                                <button onClick={() => handleTranspose(-1)} className="p-2 hover:bg-gray-700 rounded-lg transition-colors"><Minus size={16} /></button>
                                <span className="w-8 text-center font-mono font-bold">{transpose > 0 ? '+' : ''}{transpose}</span>
                                <button onClick={() => handleTranspose(1)} className="p-2 hover:bg-gray-700 rounded-lg transition-colors"><Plus size={16} /></button>
                            </div>
                        </div>

                        <div className="flex items-center gap-4 bg-gray-900/50 p-2 rounded-xl">
                             <span className="text-xs text-gray-400 uppercase font-bold ml-2">Tempo</span>
                             <div className="flex items-center gap-2 pr-2">
                                <input
                                    type="range"
                                    min="40"
                                    max="200"
                                    value={bpm}
                                    onChange={handleBpmChange}
                                    className="w-32 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                                />
                                <span className="w-8 text-center font-mono font-bold text-sm">{bpm}</span>
                             </div>
                        </div>
                    </div>

                    {/* Middle Row: Playback Controls */}
                    <div className="flex justify-center items-center gap-8">
                        <button className="text-gray-400 hover:text-white transition-colors"><SkipBack size={28} /></button>

                        <button
                            onClick={handlePlay}
                            className={classNames(
                                "w-20 h-20 rounded-full flex items-center justify-center shadow-lg transform transition-all hover:scale-105 active:scale-95",
                                isPlaying
                                    ? "bg-red-500 hover:bg-red-600 text-white"
                                    : "bg-blue-500 hover:bg-blue-600 text-white"
                            )}
                        >
                            {isPlaying ? <Square size={32} fill="currentColor" /> : <Play size={36} fill="currentColor" className="ml-2" />}
                        </button>

                        <button className="text-gray-400 hover:text-white transition-colors"><SkipForward size={28} /></button>
                    </div>
                </div>
            </div>

         </div>
      </div>
    </div>
  );
}

export default App;
