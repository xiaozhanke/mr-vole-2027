import { useRef, useState } from 'react';
import {
  CHARACTER_SKINS,
  type CharacterSkin,
  type FortuneItem,
  type SkinId,
} from '../data/giftContent';

export type StagePhase = 'disguised' | 'revealed';

interface FloatingToken {
  id: number;
  x: number;
  y: number;
  symbol: string;
}

interface CharacterStageProps {
  phase: StagePhase;
  currentSkin: CharacterSkin;
  activeSkinId: SkinId;
  tapCount: number;
  currentFortune: FortuneItem | null;
  unlockNotice: { skinId: SkinId; name: string } | null;
  onRevealTrueForm: () => void;
  onTapSunglasses: () => void;
  onTapBelly: () => void;
  onSelectSkin: (skinId: SkinId) => void;
  onOpenAvatar: () => void;
  onOpenLetter: () => void;
  onDismissNotice: () => void;
}

export function CharacterStage({
  phase,
  currentSkin,
  activeSkinId,
  tapCount,
  currentFortune,
  unlockNotice,
  onRevealTrueForm,
  onTapSunglasses,
  onTapBelly,
  onSelectSkin,
  onOpenAvatar,
  onOpenLetter,
  onDismissNotice,
}: CharacterStageProps) {
  const [squishKey, setSquishKey] = useState(0);
  const [glintKey, setGlintKey] = useState(0);
  const [floatingTokens, setFloatingTokens] = useState<FloatingToken[]>([]);
  const [lockedHint, setLockedHint] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const tokenIdRef = useRef(0);
  const hintTimerRef = useRef<number | null>(null);

  const spawnFloatingToken = (clientX: number, clientY: number, symbols: string[]) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const x = Math.max(24, Math.min(rect.width - 24, clientX - rect.left));
    const y = Math.max(24, Math.min(rect.height - 24, clientY - rect.top));
    const id = ++tokenIdRef.current;
    const symbol = symbols[id % symbols.length];

    setFloatingTokens((prev) => [...prev.slice(-6), { id, x, y, symbol }]);
    window.setTimeout(() => {
      setFloatingTokens((prev) => prev.filter((item) => item.id !== id));
    }, 900);
  };

  const triggerSquish = () => {
    setSquishKey((k) => k + 1);
  };

  const handleSpriteClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (phase === 'disguised') {
      onRevealTrueForm();
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const relY = (e.clientY - rect.top) / Math.max(1, rect.height);

    triggerSquish();
    spawnFloatingToken(e.clientX, e.clientY, currentSkin.particleSet);

    // Upper-middle band corresponds to the iconic sunglasses
    if (relY >= 0.28 && relY <= 0.50) {
      setGlintKey((k) => k + 1);
      onTapSunglasses();
    } else {
      onTapBelly();
    }
  };

  const handleSkinClick = (skin: CharacterSkin) => {
    const unlocked = tapCount >= skin.unlockAtTaps;
    if (!unlocked) {
      const remaining = skin.unlockAtTaps - tapCount;
      setLockedHint(`再戳戳田鼠先生 ${remaining} 下，就能解锁「${skin.name}」`);
      if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
      hintTimerRef.current = window.setTimeout(() => setLockedHint(null), 2400);
      return;
    }
    setLockedHint(null);
    onSelectSkin(skin.id);
    triggerSquish();
  };

  const showFortuneBanner = phase === 'revealed' && currentFortune;

  return (
    <section
      className={`play-stage ${phase === 'disguised' ? 'is-disguised-stage' : ''}`}
      aria-label="田鼠先生羊年潮玩互动舞台"
    >
      {/* Top dynamic fortune strip or unlock celebration */}
      <div className="stage-message-slot" aria-live="polite">
        {unlockNotice ? (
          <div className="unlock-banner">
            <span className="unlock-text">已解锁限定款：{unlockNotice.name}</span>
            <button
              type="button"
              className="unlock-switch-link"
              onClick={() => {
                onSelectSkin(unlockNotice.skinId);
                onDismissNotice();
              }}
            >
              立刻换装
            </button>
          </div>
        ) : showFortuneBanner ? (
          <div key={currentFortune.id} className="fortune-slip">
            <span className="fortune-tag">{currentFortune.tag}</span>
            <p className="fortune-text">{currentFortune.text}</p>
          </div>
        ) : (
          <div className="disguise-heading-block">
            <h1 className="stage-title">咦，好像混进一只戴墨镜的羊</h1>
            <p className="stage-lead">
              圆滚滚、毛茸茸，但那副黑框墨镜太眼熟了。点点它，看看羊皮底下是谁。
            </p>
          </div>
        )}
      </div>

      {/* Central tactile toy stage */}
      <div
        ref={stageRef}
        className={`toy-pedestal ${activeSkinId === 'starlight' ? 'is-starlight' : ''}`}
      >
        <div className="pedestal-halo" aria-hidden="true" />
        <div className="pedestal-shadow" aria-hidden="true" />

        <div
          key={squishKey}
          role="button"
          tabIndex={0}
          className={`toy-figure ${phase === 'disguised' ? 'is-disguised' : 'is-squish-ready'}`}
          aria-label={
            phase === 'disguised'
              ? '点击扒掉羊皮，揭晓田鼠先生本尊'
              : `与${currentSkin.name}互动：点墨镜抽 2027 好运签，戳肚皮听 Q 弹音效`
          }
          onClick={handleSpriteClick}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              if (phase === 'disguised') {
                onRevealTrueForm();
              } else {
                triggerSquish();
                setGlintKey((k) => k + 1);
                onTapSunglasses();
              }
            }
          }}
        >
          <img
            src={currentSkin.image}
            alt={`田鼠先生 ${currentSkin.name}`}
            className="toy-sprite"
            width={880}
            height={880}
            fetchPriority="high"
            decoding="sync"
            draggable={false}
          />

          {/* Sunglasses glint sweep effect */}
          {phase === 'revealed' && glintKey > 0 && (
            <div key={glintKey} className="sunglasses-glint" aria-hidden="true" />
          )}
        </div>

        {/* Floating interaction symbols */}
        {floatingTokens.map((token) => (
          <span
            key={token.id}
            className="floating-token"
            style={{ left: `${token.x}px`, top: `${token.y}px` }}
            aria-hidden="true"
          >
            {token.symbol}
          </span>
        ))}
      </div>

      {/* Preload other skins with low priority so switching is instant */}
      <div className="sr-preload" aria-hidden="true">
        {CHARACTER_SKINS.filter((s) => s.id !== currentSkin.id).map((skin) => (
          <img
            key={skin.id}
            src={skin.image}
            alt=""
            width={1}
            height={1}
            fetchPriority="low"
          />
        ))}
      </div>

      {/* Phase-specific controls */}
      {phase === 'disguised' ? (
        <div className="disguise-action">
          <button type="button" className="btn-primary" onClick={onRevealTrueForm}>
            掀开羊皮帽
          </button>
        </div>
      ) : (
        <div className="revealed-controls">
          <div className="interaction-bar">
            <p className="interaction-caption">
              {lockedHint ?? currentSkin.subtitle}
            </p>
            <button
              type="button"
              className="text-action-btn"
              onClick={() => {
                triggerSquish();
                setGlintKey((k) => k + 1);
                onTapSunglasses();
              }}
            >
              换一条墨镜签
            </button>
          </div>

          {/* Connected segmented control for skin switching */}
          <div className="skin-switcher" role="tablist" aria-label="切换田鼠先生羊年限定造型">
            {CHARACTER_SKINS.map((skin) => {
              const unlocked = tapCount >= skin.unlockAtTaps;
              const isSelected = activeSkinId === skin.id;
              return (
                <button
                  key={skin.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`skin-tab ${isSelected ? 'is-active' : ''} ${!unlocked ? 'is-locked' : ''}`}
                  onClick={() => handleSkinClick(skin)}
                >
                  <span className="skin-tab-name">{skin.name}</span>
                  {!unlocked && (
                    <span className="skin-tab-lock" aria-hidden="true">
                      待解锁
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Two calm bottom actions */}
          <div className="gift-actions">
            <button type="button" className="btn-primary" onClick={onOpenAvatar}>
              存为 2027 专属头像
            </button>
            <button type="button" className="btn-secondary" onClick={onOpenLetter}>
              拆开柯柯的新年信
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
