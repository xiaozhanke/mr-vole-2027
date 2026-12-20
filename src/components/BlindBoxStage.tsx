import { useRef, useState } from 'react';
import { soundEngine } from '../audio/soundEngine';

interface BlindBoxStageProps {
  onUnbox: () => void;
}

export function BlindBoxStage({ onUnbox }: BlindBoxStageProps) {
  const [tearProgress, setTearProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isOpening, setIsOpening] = useState(false);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const lastTickStepRef = useRef(0);

  const triggerOpen = () => {
    if (isOpening) return;
    soundEngine.unlock();
    soundEngine.playBoxPop();
    setIsOpening(true);
    setTearProgress(1);
    window.setTimeout(() => {
      onUnbox();
    }, 520);
  };

  const updateProgressFromClientX = (clientX: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const raw = (clientX - rect.left - 24) / Math.max(1, rect.width - 48);
    const clamped = Math.max(0, Math.min(1, raw));
    setTearProgress(clamped);

    const step = Math.floor(clamped * 10);
    if (step > lastTickStepRef.current) {
      lastTickStepRef.current = step;
      soundEngine.playZipTick(clamped);
    }

    if (clamped >= 0.86) {
      setIsDragging(false);
      triggerOpen();
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isOpening) return;
    soundEngine.unlock();
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    updateProgressFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || isOpening) return;
    updateProgressFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    if (!isDragging || isOpening) return;
    setIsDragging(false);
    if (tearProgress >= 0.72) {
      triggerOpen();
    } else {
      setTearProgress(0);
      lastTickStepRef.current = 0;
    }
  };

  return (
    <section className="unbox-stage" aria-label="2027 羊年限定盲盒开箱">
      <div className={`blind-box ${isOpening ? 'is-opening' : ''}`}>
        {/* Lid */}
        <div
          className="blind-box-lid"
          style={{
            transform: isOpening
              ? 'translateY(-44px) rotate(-8deg) scale(1.02)'
              : `translateY(${-tearProgress * 8}px) rotate(${-tearProgress * 2.5}deg)`,
          }}
        >
          <div className="blind-box-lid-top">
            <span className="seal-mark" aria-hidden="true">
              未
            </span>
            <span className="lid-label">丁未新春 · 限定盲盒</span>
          </div>
          <div className="blind-box-perforation" aria-hidden="true" />
        </div>

        {/* Interactive Tear Strip */}
        <div
          ref={trackRef}
          className={`tear-strip ${isDragging ? 'is-dragging' : ''}`}
          role="slider"
          tabIndex={0}
          aria-label="向右滑动撕开盲盒封条"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(tearProgress * 100)}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
              e.preventDefault();
              triggerOpen();
            }
          }}
        >
          <div
            className="tear-strip-peeled"
            style={{ width: `${Math.min(100, tearProgress * 100)}%` }}
          />
          <span className="tear-strip-hint">
            {tearProgress > 0.15 ? '继续向右撕开...' : '按住向右撕开封条'}
          </span>
          <div
            className="tear-pull-tab"
            style={{
              left: `calc(${tearProgress * 100}% - ${tearProgress * 46}px)`,
            }}
            aria-hidden="true"
          >
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
              <path
                d="M7 4L13 10L7 16"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>

        {/* Box Body */}
        <div className="blind-box-body">
          <div className="box-inner-frame">
            <svg
              className="box-silhouette"
              viewBox="0 0 180 140"
              fill="none"
              aria-hidden="true"
            >
              {/* Subtle gold line-art sheep cloud + sunglasses motif */}
              <path
                d="M52 98C36 98 26 86 28 71C22 61 28 45 41 44C47 30 65 23 82 28C96 20 116 24 125 38C141 37 154 50 151 66C156 79 147 98 130 98H52Z"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              {/* Iconic sunglasses */}
              <rect
                x="56"
                y="54"
                width="28"
                height="24"
                rx="6"
                fill="currentColor"
                fillOpacity="0.92"
              />
              <rect
                x="96"
                y="54"
                width="28"
                height="24"
                rx="6"
                fill="currentColor"
                fillOpacity="0.92"
              />
              <path d="M84 64H96" stroke="currentColor" strokeWidth="2.6" />
              <path
                d="M62 72L74 58M102 72L114 58"
                stroke="#C73E32"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              {/* Tiny cute buck teeth peek */}
              <rect x="85" y="83" width="4.5" height="6" rx="1" fill="currentColor" />
              <rect x="90.5" y="83" width="4.5" height="6" rx="1" fill="currentColor" />
              {/* Sparkle stars */}
              <path
                d="M36 28L38 33L43 35L38 37L36 42L34 37L29 35L34 33L36 28Z"
                fill="currentColor"
                fillOpacity="0.7"
              />
              <path
                d="M148 26L149.5 30L153.5 31.5L149.5 33L148 37L146.5 33L142.5 31.5L146.5 30L148 26Z"
                fill="currentColor"
                fillOpacity="0.7"
              />
            </svg>

            <h1 className="box-title">田鼠先生</h1>
            <p className="box-subtitle">2027 羊年新春限定版 · 内含隐藏款</p>
            <p className="box-from">柯柯 赠</p>
          </div>
        </div>
      </div>

      <div className="unbox-fallback">
        <button type="button" className="btn-primary" onClick={triggerOpen} disabled={isOpening}>
          {isOpening ? '正在拆开盲盒...' : '一键拆开盲盒'}
        </button>
      </div>
    </section>
  );
}
