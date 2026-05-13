import { Platform } from 'react-native';

const webChime = (freqs, duration = 0.4) => {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.value = freq;
      const t = ctx.currentTime + i * 0.13;
      gain.gain.setValueAtTime(0.22, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
      osc.start(t);
      osc.stop(t + duration);
    });
  } catch (_) {}
};

export const playChime = () => {
  if (Platform.OS === 'web') webChime([659.25, 783.99]);
};

export const playComplete = () => {
  if (Platform.OS === 'web') webChime([523.25, 659.25, 783.99, 1046.5], 0.5);
};

export const playCelebration = () => {
  if (Platform.OS === 'web') webChime([523.25, 659.25, 783.99, 1046.5, 1318.5], 0.55);
};
