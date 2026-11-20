// Initialize standard web audio synthesis context
const AudioContext = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;

// Sequential piano layout configuration (C3 to G5)
const notesData = [
  { note: "C3",  type: "white", freq: 130.81, keyMap: "1" },
  { note: "C#3", type: "black", freq: 138.59, keyMap: "2" },
  { note: "D3",  type: "white", freq: 146.83, keyMap: "3" },
  { note: "D#3", type: "black", freq: 155.56, keyMap: "4" },
  { note: "E3",  type: "white", freq: 164.81, keyMap: "5" },
  { note: "F3",  type: "white", freq: 174.61, keyMap: "6" },
  { note: "F#3", type: "black", freq: 185.00, keyMap: "7" },
  { note: "G3",  type: "white", freq: 196.00, keyMap: "8" },
  { note: "G#3", type: "black", freq: 207.65, keyMap: "9" },
  { note: "A3",  type: "white", freq: 220.00, keyMap: "0" },
  { note: "A#3", type: "black", freq: 233.08, keyMap: "q" },
  { note: "B3",  type: "white", freq: 246.94, keyMap: "w" },
  { note: "C4",  type: "white", freq: 261.63, keyMap: "e" },
  { note: "C#4", type: "black", freq: 277.18, keyMap: "r" },
  { note: "D4",  type: "white", freq: 293.66, keyMap: "t" },
  { note: "D#4", type: "black", freq: 311.13, keyMap: "y" },
  { note: "E4",  type: "white", freq: 329.63, keyMap: "u" },
  { note: "F4",  type: "white", freq: 349.23, keyMap: "i" },
  { note: "F#4", type: "black", freq: 369.99, keyMap: "o" },
  { note: "G4",  type: "white", freq: 392.00, keyMap: "p" }
];

const keyboard = document.getElementById("keyboard");
const activeOscillators = {};

function initAudio() {
  if (!audioCtx) {
    audioCtx = new AudioContext();
  }
}

function playNote(freq, noteName) {
  initAudio();
  if (activeOscillators[noteName]) return;

  const osc = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();

  osc.type = "triangle";
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

  gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
  gainNode.gain.linearRampToValueAtTime(0.2, audioCtx.currentTime + 0.02);

  osc.connect(gainNode);
  gainNode.connect(audioCtx.destination);
  osc.start();

  activeOscillators[noteName] = { osc, gainNode };
}

function stopNote(noteName) {
  if (!activeOscillators[noteName]) return;

  const { osc, gainNode } = activeOscillators[noteName];
  gainNode.gain.setValueAtTime(gainNode.gain.value, audioCtx.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.1);
  
  setTimeout(() => {
    osc.stop();
    osc.disconnect();
  }, 100);

  delete activeOscillators[noteName];
}

// Generate keyboard nodes programmatically
notesData.forEach(data => {
  const keyDiv = document.createElement("div");
  keyDiv.className = `key ${data.type}`;
  keyDiv.dataset.note = data.note;
  keyDiv.innerHTML = `<span>${data.keyMap.toUpperCase()}</span>`;

  keyDiv.addEventListener("mousedown", () => {
    playNote(data.freq, data.note);
    keyDiv.classList.add("active");
  });

  const endPlay = () => {
    stopNote(data.note);
    keyDiv.classList.remove("active");
  };

  keyDiv.addEventListener("mouseup", endPlay);
  keyDiv.addEventListener("mouseleave", endPlay);

  keyboard.appendChild(keyDiv);
});

// Peripheral hardware listeners
window.addEventListener("keydown", (e) => {
  const data = notesData.find(d => d.keyMap === e.key.toLowerCase());
  if (data) {
    playNote(data.freq, data.note);
    const targetKey = keyboard.querySelector(`[data-note="${data.note}"]`);
    if (targetKey) targetKey.classList.add("active");
  }
});

window.addEventListener("keyup", (e) => {
  const data = notesData.find(d => d.keyMap === e.key.toLowerCase());
  if (data) {
    stopNote(data.note);
    const targetKey = keyboard.querySelector(`[data-note="${data.note}"]`);
    if (targetKey) targetKey.classList.remove("active");
  }
});
