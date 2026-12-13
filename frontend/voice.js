(function (global) {
  "use strict";

  var language = "en";
  var voices = [];
  var queue = [];
  var callbacks = [];
  var isMuted = false;
  var processing = false;
  var finishCurrent = null;
  var audioContext = null;
  var masterGain = null;
  var voicesChangeAttached = false;

  var languageTags = {
    en: "en-IN",
    hi: "hi-IN"
  };

  var chimes = {
    payment_received: [{ frequency: 880, duration: 0.14, volume: 0.09 }],
    loan_started: [
      { frequency: 660, duration: 0.13, volume: 0.08 },
      { frequency: 880, duration: 0.16, volume: 0.08 }
    ],
    loan_cleared: [
      { frequency: 660, duration: 0.12, volume: 0.08 },
      { frequency: 830, duration: 0.12, volume: 0.08 },
      { frequency: 1046, duration: 0.2, volume: 0.08 }
    ],
    carried_over: [{ frequency: 440, duration: 0.2, volume: 0.06 }],
    overdue: [{ frequency: 392, duration: 0.22, volume: 0.06 }]
  };

  function refreshVoices() {
    if (!global.speechSynthesis) {
      voices = [];
      return voices;
    }

    voices = global.speechSynthesis.getVoices();
    return voices;
  }

  function attachVoicesChanged() {
    if (voicesChangeAttached || !global.speechSynthesis) {
      return;
    }

    if (typeof global.speechSynthesis.addEventListener === "function") {
      global.speechSynthesis.addEventListener("voiceschanged", refreshVoices);
    } else {
      global.speechSynthesis.onvoiceschanged = refreshVoices;
    }
    voicesChangeAttached = true;
  }

  function voiceFor(lang) {
    var target = languageTags[lang].toLowerCase();
    var prefix = lang.toLowerCase();
    var exact = voices.find(function (voice) {
      return voice.lang && voice.lang.toLowerCase() === target;
    });

    return exact || voices.find(function (voice) {
      return voice.lang && voice.lang.toLowerCase().indexOf(prefix) === 0;
    }) || null;
  }

  function ensureAudioContext() {
    var AudioContextConstructor =
      global.AudioContext || global.webkitAudioContext;

    if (!AudioContextConstructor) {
      return null;
    }

    if (!audioContext) {
      audioContext = new AudioContextConstructor();
      masterGain = audioContext.createGain();
      masterGain.gain.value = isMuted ? 0 : 1;
      masterGain.connect(audioContext.destination);
    }
    return audioContext;
  }

  function playChime(eventName) {
    var notes = chimes[eventName];
    var context = audioContext;

    if (isMuted || !notes || !context || context.state !== "running") {
      return Promise.resolve();
    }

    var startAt = context.currentTime + 0.015;
    var endAt = startAt;

    notes.forEach(function (note) {
      var oscillator = context.createOscillator();
      var gain = context.createGain();
      var noteEnd = startAt + note.duration;

      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(note.frequency, startAt);
      gain.gain.setValueAtTime(0.0001, startAt);
      gain.gain.exponentialRampToValueAtTime(note.volume, startAt + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, noteEnd);
      oscillator.connect(gain);
      gain.connect(masterGain);
      oscillator.start(startAt);
      oscillator.stop(noteEnd);
      endAt = noteEnd;
      startAt = noteEnd + 0.035;
    });

    var waitMs = Math.max(0, (endAt - context.currentTime) * 1000);
    return new Promise(function (resolve) {
      global.setTimeout(resolve, waitMs);
    });
  }

  function caption(text) {
    callbacks.slice().forEach(function (callback) {
      try {
        callback(text);
      } catch (error) {
        global.setTimeout(function () {
          throw error;
        }, 0);
      }
    });
  }

  function completeCurrent() {
    if (!processing) {
      return;
    }
    processing = false;
    finishCurrent = null;
    processQueue();
  }

  function processQueue() {
    if (processing || queue.length === 0) {
      return;
    }

    var item = queue.shift();
    var done = false;
    processing = true;
    finishCurrent = function () {
      if (done) {
        return;
      }
      done = true;
      completeCurrent();
    };

    caption(item.text);
    playChime(item.event).then(function () {
      if (isMuted || !global.speechSynthesis) {
        finishCurrent();
        return;
      }

      var voice = voiceFor(item.language);
      if (!voice) {
        finishCurrent();
        return;
      }

      var utterance = new global.SpeechSynthesisUtterance(item.text);
      utterance.lang = languageTags[item.language];
      utterance.voice = voice;
      utterance.rate = 0.95;
      utterance.onend = finishCurrent;
      utterance.onerror = finishCurrent;
      global.speechSynthesis.speak(utterance);
    }).catch(function () {
      finishCurrent();
    });
  }

  function enqueue(text, event, lang) {
    if (typeof text !== "string" || !text.trim()) {
      return;
    }
    queue.push({
      text: text.trim(),
      event: event || null,
      language: lang || language
    });
    processQueue();
  }

  var SoundboxVoice = {
    init: function () {
      attachVoicesChanged();
      refreshVoices();

      if (voices.length > 0 || !global.speechSynthesis) {
        return Promise.resolve(voices.slice());
      }

      return new Promise(function (resolve) {
        var resolved = false;
        var timeout = global.setTimeout(function () {
          if (!resolved) {
            resolved = true;
            resolve(voices.slice());
          }
        }, 1000);

        if (global.speechSynthesis.addEventListener) {
          global.speechSynthesis.addEventListener("voiceschanged", function () {
            refreshVoices();
            if (!resolved && voices.length > 0) {
              resolved = true;
              global.clearTimeout(timeout);
              resolve(voices.slice());
            }
          }, { once: true });
        }
      });
    },

    setLanguage: function (lang) {
      if (lang !== "en" && lang !== "hi") {
        throw new TypeError('Language must be "en" or "hi".');
      }
      language = lang;
      refreshVoices();
    },

    speak: function (text) {
      enqueue(text, null, language);
    },

    speakEvent: function (apiResponse) {
      if (!apiResponse || typeof apiResponse !== "object") {
        return;
      }
      enqueue(apiResponse["message_" + language], apiResponse.event, language);
    },

    mute: function () {
      isMuted = true;
      if (masterGain && audioContext) {
        masterGain.gain.setValueAtTime(0, audioContext.currentTime);
      }
      if (global.speechSynthesis) {
        global.speechSynthesis.cancel();
      }
      if (finishCurrent) {
        finishCurrent();
      }
    },

    unmute: function () {
      isMuted = false;
      if (masterGain && audioContext) {
        masterGain.gain.setValueAtTime(1, audioContext.currentTime);
      }
    },

    isMuted: function () {
      return isMuted;
    },

    hasVoiceFor: function (lang) {
      if (lang !== "en" && lang !== "hi") {
        return false;
      }
      refreshVoices();
      return voiceFor(lang) !== null;
    },

    onCaption: function (callback) {
      if (typeof callback !== "function") {
        throw new TypeError("Caption callback must be a function.");
      }
      callbacks.push(callback);
      return function () {
        callbacks = callbacks.filter(function (registered) {
          return registered !== callback;
        });
      };
    },

    unlock: function () {
      try {
        var context = ensureAudioContext();
        if (!context) {
          return Promise.resolve(false);
        }
        return context.resume().then(function () {
          return context.state === "running";
        }).catch(function () {
          return false;
        });
      } catch (error) {
        return Promise.resolve(false);
      }
    }
  };

  global.SoundboxVoice = SoundboxVoice;
})(window);
