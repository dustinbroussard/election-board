import { useState, useEffect, useRef, useCallback } from 'react';
import { AppState, Action } from '../types';

export function useTimeline(state: AppState, dispatch: React.Dispatch<Action>) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [playbackSpeed, setPlaybackSpeed] = useState(1000);
  const timerRef = useRef<number | null>(null);

  const history = state.history;

  const stop = useCallback(() => {
    setIsPlaying(false);
    if (timerRef.current) window.clearInterval(timerRef.current);
  }, []);

  const stepForward = useCallback(() => {
    if (currentIndex < history.length - 1) {
      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);
      dispatch({ type: 'hydrate', state: history[nextIndex] as AppState });
    } else {
      stop();
    }
  }, [currentIndex, history, dispatch, stop]);

  const stepBackward = useCallback(() => {
    if (currentIndex > 0) {
      const nextIndex = currentIndex - 1;
      setCurrentIndex(nextIndex);
      dispatch({ type: 'hydrate', state: history[nextIndex] as AppState });
    }
  }, [currentIndex, history, dispatch]);

  const play = useCallback(() => {
    if (currentIndex >= history.length - 1) {
      setCurrentIndex(-1); // Restart
    }
    setIsPlaying(true);
  }, [currentIndex, history.length]);

  useEffect(() => {
    if (isPlaying) {
      timerRef.current = window.setInterval(stepForward, playbackSpeed);
    } else {
      if (timerRef.current) window.clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) window.clearInterval(timerRef.current); };
  }, [isPlaying, stepForward, playbackSpeed]);

  return {
    isPlaying,
    currentIndex,
    historyLength: history.length,
    play,
    pause: stop,
    stepForward,
    stepBackward,
    playbackSpeed,
    setPlaybackSpeed,
    setCurrentIndex
  };
}
