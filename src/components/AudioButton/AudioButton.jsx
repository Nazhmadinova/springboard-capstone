import { useState } from 'react';
import styles from './AudioButton.module.css';

// Uses the browser's built-in voice. It is free and does not need an API.
function speak(word) {
  return new Promise((resolve, reject) => {
    if (!window.speechSynthesis) {
      reject(new Error('This browser cannot read words aloud'));
      return;
    }
    const speech = new SpeechSynthesisUtterance(word);
    speech.lang = 'en-US';
    speech.onend = resolve;
    speech.onerror = reject;
    window.speechSynthesis.speak(speech);
  });
}

export default function AudioButton({ audioUrl, word }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState('');

  async function playRecording() {
    if (!audioUrl) {
      return false;
    }
    try {
      await new Audio(audioUrl).play();
      return true;
    } catch {
      return false; // the recording is missing or blocked
    }
  }

  async function handlePlay() {
    setError('');
    setIsPlaying(true);
    try {
      // Try the real recording first, then the browser's voice
      const recordingPlayed = await playRecording();
      if (!recordingPlayed) {
        await speak(word);
      }
    } catch {
      setError('This audio could not be played.');
    } finally {
      setIsPlaying(false);
    }
  }

  return (
    <span className={styles.wrapper}>
      <button
        type="button"
        onClick={handlePlay}
        disabled={isPlaying}
        aria-label={`Listen to ${word}`}
      >
        ▶ Listen
      </button>
      {error && (
        <span role="alert" className={styles.error}>
          {error}
        </span>
      )}
    </span>
  );
}
