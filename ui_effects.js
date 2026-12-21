(() => {
  'use strict';
  const storageKey = 'arcalculator.uiSounds.v14';
  const readPreference = () => { try { return localStorage.getItem(storageKey) !== 'false'; } catch { return true; } };
  const savePreference = value => { try { localStorage.setItem(storageKey, String(value)); } catch {} };
  let enabled = readPreference();
  let context = null;
  const toggle = document.getElementById('uiSoundToggle');
  if (toggle) {
    toggle.checked = enabled;
    toggle.addEventListener('change', () => {
      enabled = !!toggle.checked;
      savePreference(enabled);
      if (!enabled && context) context.suspend().catch(() => {});
    });
  }
  function getContext() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    if (!context) context = new AudioContext();
    if (context.state === 'suspended') context.resume().catch(() => {});
    return context;
  }
  function tone(frequency, start, duration, gain, type = 'sine') {
    const audio = getContext();
    if (!audio || !enabled) return;
    const oscillator = audio.createOscillator();
    const volume = audio.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, audio.currentTime + start);
    volume.gain.setValueAtTime(0.0001, audio.currentTime + start);
    volume.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), audio.currentTime + start + 0.006);
    volume.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + start + duration);
    oscillator.connect(volume);
    volume.connect(audio.destination);
    oscillator.start(audio.currentTime + start);
    oscillator.stop(audio.currentTime + start + duration + 0.01);
  }
  window.ARUISounds = {
    play(kind = 'click') {
      if (!enabled) return;
      if (kind === 'success') { tone(660, 0, 0.065, 0.009); tone(880, 0.07, 0.075, 0.008); }
      else if (kind === 'error') { tone(250, 0, 0.085, 0.008, 'triangle'); }
      else { tone(520, 0, 0.022, 0.0035); }
    },
    setEnabled(value) {
      enabled = !!value;
      if (toggle) toggle.checked = enabled;
      savePreference(enabled);
    },
    get enabled() { return enabled; }
  };
  document.addEventListener('click', event => {
    const control = event.target.closest('button,[role="button"],a.btn');
    if (control && !control.disabled && !control.dataset.soundSkip) window.ARUISounds.play('click');
  }, true);
})();
