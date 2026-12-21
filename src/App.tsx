import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { soundEngine } from './audio/soundEngine';
import { AvatarModal } from './components/AvatarModal';
import { BlindBoxStage } from './components/BlindBoxStage';
import { CharacterStage } from './components/CharacterStage';
import {
  FestiveCanvas,
  type BurstTheme,
  type FestiveCanvasHandle,
} from './components/FestiveCanvas';
import { LetterModal } from './components/LetterModal';
import { CHARACTER_SKINS, FORTUNE_LIST, type SkinId } from './data/giftContent';
import { preloadSkinImages } from './utils/avatarGenerator';

type AppStep = 'sealed' | 'disguised' | 'revealed';

export function App() {
  const [step, setStep] = useState<AppStep>('sealed');
  const [activeSkinId, setActiveSkinId] = useState<SkinId>('disguise');
  const [tapCount, setTapCount] = useState(0);
  const [fortuneIndex, setFortuneIndex] = useState(0);
  const [muted, setMuted] = useState(false);
  const [avatarOpen, setAvatarOpen] = useState(false);
  const [letterOpen, setLetterOpen] = useState(false);
  const [unlockNotice, setUnlockNotice] = useState<{ skinId: SkinId; name: string } | null>(null);

  const canvasRef = useRef<FestiveCanvasHandle | null>(null);

  useEffect(() => {
    // Warm up and decode all 4 WebP sprites while the user views/tears the blind box
    preloadSkinImages([
      './assets/sheep-disguise.webp',
      './assets/sheep-reveal.webp',
      './assets/sheep-feast.webp',
      './assets/sheep-starlight.webp',
    ]);
  }, []);

  const currentSkin = useMemo(
    () => CHARACTER_SKINS.find((item) => item.id === activeSkinId) ?? CHARACTER_SKINS[0],
    [activeSkinId],
  );

  const currentFortune = step === 'revealed' ? FORTUNE_LIST[fortuneIndex % FORTUNE_LIST.length] : null;

  const registerInteraction = useCallback(() => {
    setTapCount((prev) => {
      const next = prev + 1;
      const newlyUnlocked = CHARACTER_SKINS.find(
        (skin) => skin.unlockAtTaps > 0 && skin.unlockAtTaps === next,
      );
      if (newlyUnlocked) {
        soundEngine.playRevealFirework();
        const theme: BurstTheme =
          newlyUnlocked.id === 'starlight'
            ? 'starlight'
            : newlyUnlocked.id === 'feast'
              ? 'feast'
              : 'festive';
        canvasRef.current?.burst(0.5, 0.42, theme);
        setUnlockNotice({ skinId: newlyUnlocked.id, name: newlyUnlocked.name });
      }
      return next;
    });
  }, []);

  const handleUnbox = () => {
    setStep('disguised');
    setActiveSkinId('disguise');
    canvasRef.current?.confettiShower();
  };

  const handleRevealTrueForm = () => {
    soundEngine.unlock();
    soundEngine.playRevealFirework();
    setStep('revealed');
    setActiveSkinId('reveal');
    setFortuneIndex(0);
    canvasRef.current?.burst(0.5, 0.4, 'festive');
    window.setTimeout(() => {
      canvasRef.current?.burst(0.28, 0.34, 'festive');
      canvasRef.current?.burst(0.72, 0.36, 'starlight');
    }, 180);
  };

  const handleTapSunglasses = () => {
    soundEngine.unlock();
    soundEngine.playChime();
    setUnlockNotice(null);
    setFortuneIndex((i) => (i + 1) % FORTUNE_LIST.length);
    registerInteraction();
  };

  const handleTapBelly = () => {
    soundEngine.unlock();
    soundEngine.playBoing();
    registerInteraction();
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate?.(16);
    }
  };

  const handleSelectSkin = (skinId: SkinId) => {
    soundEngine.unlock();
    if (skinId === 'disguise') {
      soundEngine.playBoing();
    } else {
      soundEngine.playChime();
    }
    setActiveSkinId(skinId);
    setUnlockNotice((prev) => (prev?.skinId === skinId ? null : prev));

    const themeBySkin: Record<SkinId, BurstTheme> = {
      reveal: 'festive',
      feast: 'feast',
      starlight: 'starlight',
      disguise: 'wool',
    };
    canvasRef.current?.burst(0.5, 0.42, themeBySkin[skinId]);
  };

  const handleToggleMute = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    soundEngine.setMuted(nextMuted);
    if (!nextMuted) {
      soundEngine.unlock();
      soundEngine.playChime();
    }
  };

  const handleResetBox = () => {
    soundEngine.unlock();
    soundEngine.playPaperOpen();
    setStep('sealed');
    setActiveSkinId('disguise');
    setUnlockNotice(null);
  };

  const handleOpenLetter = () => {
    soundEngine.unlock();
    soundEngine.playPaperOpen();
    setLetterOpen(true);
  };

  const handleOpenAvatar = () => {
    soundEngine.unlock();
    soundEngine.playChime();
    setAvatarOpen(true);
  };

  return (
    <div className="app-shell">
      <FestiveCanvas ref={canvasRef} />

      <header className="top-bar">
        <div className="brand-wordmark">
          <span className="brand-seal" aria-hidden="true">
            未
          </span>
          <span className="brand-title">田鼠先生 · 2027</span>
        </div>

        <nav className="top-controls" aria-label="页面工具">
          {step !== 'sealed' && (
            <button type="button" className="tool-link" onClick={handleResetBox}>
              重拆盲盒
            </button>
          )}
          <button
            type="button"
            className="tool-link"
            aria-pressed={muted}
            onClick={handleToggleMute}
          >
            {muted ? '声音已关' : '音效开启'}
          </button>
        </nav>
      </header>

      <main className="main-stage">
        {step === 'sealed' ? (
          <BlindBoxStage onUnbox={handleUnbox} />
        ) : (
          <CharacterStage
            phase={step}
            currentSkin={currentSkin}
            activeSkinId={activeSkinId}
            tapCount={tapCount}
            currentFortune={currentFortune}
            unlockNotice={unlockNotice}
            onRevealTrueForm={handleRevealTrueForm}
            onTapSunglasses={handleTapSunglasses}
            onTapBelly={handleTapBelly}
            onSelectSkin={handleSelectSkin}
            onOpenAvatar={handleOpenAvatar}
            onOpenLetter={handleOpenLetter}
            onDismissNotice={() => setUnlockNotice(null)}
          />
        )}
      </main>

      <footer className="page-footer">
        <p>
          {step === 'revealed'
            ? '戳肚皮听 Q 弹音效 · 点墨镜抽 2027 好运签'
            : '丁未羊年新春限定礼物 · 柯柯 致 田鼠先生'}
        </p>
      </footer>

      <AvatarModal open={avatarOpen} skin={currentSkin} onClose={() => setAvatarOpen(false)} />
      <LetterModal open={letterOpen} onClose={() => setLetterOpen(false)} />
    </div>
  );
}

export default App;
