import { useState, useEffect, useRef } from 'react';
import { Timer, Play, Pause, RotateCcw } from 'lucide-react';
import Button from '../ui/Button';

const MODES = { work: 25 * 60, break: 5 * 60 };

export default function PomodoroTimer() {
  const [mode, setMode] = useState('work');
  const [seconds, setSeconds] = useState(MODES.work);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setSeconds((s) => {
          if (s <= 1) {
            setRunning(false);
            const nextMode = mode === 'work' ? 'break' : 'work';
            setMode(nextMode);
            return MODES[nextMode];
          }
          return s - 1;
        });
      }, 1000);
    }
    return () => clearInterval(intervalRef.current);
  }, [running, mode]);

  const reset = () => {
    setRunning(false);
    setSeconds(MODES[mode]);
  };

  const fmt = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

  return (
    <div className="glass-card p-4">
      <div className="flex items-center gap-2 mb-3">
        <Timer size={16} className="text-accent-pink" />
        <h3 className="text-sm font-semibold">Pomodoro</h3>
        <span className="text-xs text-text-muted ml-auto capitalize">{mode}</span>
      </div>
      <p className="text-3xl font-display font-bold text-center my-4 gradient-text">{fmt}</p>
      <div className="flex gap-2">
        <Button size="sm" className="flex-1" onClick={() => setRunning(!running)}>
          {running ? <Pause size={14} /> : <Play size={14} />}
          {running ? 'Pause' : 'Start'}
        </Button>
        <Button size="sm" variant="ghost" onClick={reset}><RotateCcw size={14} /></Button>
      </div>
    </div>
  );
}
