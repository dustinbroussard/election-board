import React from 'react';
import { useTimeline } from '../../hooks/useTimeline';
import { AppState, Action } from '../../types';
import { Play, Pause, SkipBack, SkipForward, FastForward } from 'lucide-react';

interface PlaybackControlsProps {
  state: AppState;
  dispatch: React.Dispatch<Action>;
}

export function PlaybackControls({ state, dispatch }: PlaybackControlsProps) {
  const timeline = useTimeline(state, dispatch);

  if (!state.ui.isPlaybackMode) return null;

  return (
    <div className="playback-overlay">
      <div className="playback-card">
        <div className="playback-progress">
          <div 
            className="progress-bar" 
            style={{ width: `${((timeline.currentIndex + 1) / timeline.historyLength) * 100}%` }} 
          />
        </div>
        
        <div className="playback-main">
          <div className="playback-info">
            <span className="step-count">Step {timeline.currentIndex + 1} / {timeline.historyLength}</span>
          </div>

          <div className="playback-btns">
            <button className="icon-button" onClick={timeline.stepBackward}>
              <SkipBack size={18} />
            </button>
            
            {timeline.isPlaying ? (
              <button className="icon-button active" onClick={timeline.pause}>
                <Pause size={18} />
              </button>
            ) : (
              <button className="icon-button" onClick={timeline.play}>
                <Play size={18} />
              </button>
            )}

            <button className="icon-button" onClick={timeline.stepForward}>
              <SkipForward size={18} />
            </button>
          </div>

          <div className="playback-speed">
            <button 
              className={`speed-toggle ${timeline.playbackSpeed === 500 ? 'active' : ''}`}
              onClick={() => timeline.setPlaybackSpeed(500)}
            >
              2x
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
