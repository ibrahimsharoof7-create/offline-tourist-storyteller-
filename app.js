const menu = document.getElementById("destination");
const place = document.getElementById("place");
const story = document.getElementById("story");
const listen = document.getElementById("listen");
const stop = document.getElementById("stop");
const status = document.getElementById("status");

const speech = window.speechSynthesis;
const canSpeak = Boolean(speech && window.SpeechSynthesisUtterance);
let currentLine = null;

for (const name of Object.keys(stories)) {
  menu.add(new Option(name, name));
}

function stopReading(message = "") {
  currentLine = null;
  if (canSpeak) speech.cancel();
  listen.disabled = !canSpeak;
  stop.disabled = true;
  status.textContent = message;
}

function showStory() {
  stopReading();
  document.body.dataset.place = menu.value;
  place.textContent = menu.value;
  story.textContent = stories[menu.value];

  if (!canSpeak) {
    status.textContent = "This browser supports reading only.";
  }
}

function readStory() {
  const voices = speech.getVoices();
  const voice = voices.find(v => v.localService && /^en([-_]|$)/i.test(v.lang));

  if (!voice) {
    status.textContent =
      "No offline English voice is ready. Enable an English voice on your device, then try again.";
    return;
  }

  const text = place.textContent + ". " + story.textContent;
  const lines = text.match(/[^.!?]+[.!?]*/g) || [];
  let index = 0;

  listen.disabled = true;
  stop.disabled = false;
  status.textContent = "Reading " + menu.value + " aloud.";

  function nextLine() {
    if (index === lines.length) {
      stopReading("Finished reading.");
      return;
    }

    const line = new SpeechSynthesisUtterance(lines[index++].trim());
    currentLine = line;
    line.voice = voice;
    line.lang = voice.lang;

    line.onend = () => {
      if (currentLine === line) nextLine();
    };

    line.onerror = () => {
      if (currentLine === line) {
        stopReading("Audio could not play. You can still read the story.");
      }
    };

    speech.speak(line);
  }

  nextLine();
}

menu.addEventListener("change", showStory);
listen.addEventListener("click", readStory);
stop.addEventListener("click", () => stopReading("Reading stopped."));
window.addEventListener("pagehide", () => stopReading());

if (canSpeak) speech.getVoices();
showStory();