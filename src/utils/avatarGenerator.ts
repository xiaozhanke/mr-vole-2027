import type { AvatarBackdropOption, CharacterSkin } from '../data/giftContent';

export interface AvatarRenderOptions {
  imageSrc: string;
  backdrop: AvatarBackdropOption;
  includeStamp: boolean;
  adjust: CharacterSkin['avatarAdjust'];
}

const imageCache = new Map<string, HTMLImageElement>();

function resolveAbsoluteUrl(src: string): string {
  try {
    return new URL(src, window.location.href).href;
  } catch {
    return src;
  }
}

function findLoadedDomImage(absUrl: string): HTMLImageElement | null {
  if (typeof document === 'undefined') return null;
  const imgs = document.querySelectorAll('img');
  for (const img of imgs) {
    if (img.complete && img.naturalWidth > 0 && img.src === absUrl) {
      return img;
    }
  }
  return null;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  const absUrl = resolveAbsoluteUrl(src);
  const cached = imageCache.get(absUrl);
  if (cached && cached.complete && cached.naturalWidth > 0) {
    return Promise.resolve(cached);
  }

  const domImg = findLoadedDomImage(absUrl);
  if (domImg) {
    imageCache.set(absUrl, domImg);
    return Promise.resolve(domImg);
  }

  return new Promise((resolve, reject) => {
    const img = new Image();
    try {
      const targetUrl = new URL(absUrl);
      if (targetUrl.origin !== window.location.origin) {
        img.crossOrigin = 'anonymous';
      }
    } catch {
      // ignore URL parsing error
    }
    img.onload = () => {
      imageCache.set(absUrl, img);
      resolve(img);
    };
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

export function preloadSkinImages(urls: string[]): void {
  if (typeof window === 'undefined') return;
  urls.forEach((src) => {
    void loadImage(src)
      .then((img) => img.decode?.().catch(() => undefined))
      .catch(() => undefined);
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  if (typeof ctx.roundRect === 'function') {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    return;
  }
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  outerRadius: number,
  color: string,
): void {
  const innerRadius = outerRadius * 0.34;
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const angle = (i * Math.PI) / 4;
    const r = i % 2 === 0 ? outerRadius : innerRadius;
    const px = x + Math.cos(angle) * r;
    const py = y + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

export async function renderAvatarDataUrl(options: AvatarRenderOptions): Promise<string> {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('无法初始化画布');

  const { backdrop, includeStamp, imageSrc, adjust } = options;

  // Radial paper/festive background
  const grad = ctx.createRadialGradient(
    size * 0.5,
    size * 0.42,
    size * 0.08,
    size * 0.5,
    size * 0.5,
    size * 0.72,
  );
  grad.addColorStop(0, backdrop.bgStart);
  grad.addColorStop(1, backdrop.bgEnd);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle decorative halo ring
  ctx.save();
  ctx.strokeStyle = backdrop.ringColor;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(size * 0.5, size * 0.5, size * 0.43, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Starfield accents for starlight theme
  if (backdrop.id === 'starlight') {
    const stars = [
      [168, 190, 12],
      [848, 210, 14],
      [210, 770, 9],
      [812, 740, 11],
      [755, 132, 8],
      [285, 150, 7],
    ];
    stars.forEach(([x, y, r]) => {
      drawFourPointStar(ctx, x, y, r, 'rgba(242, 214, 149, 0.75)');
    });
  } else {
    // Subtle corner sparkles
    drawFourPointStar(ctx, 175, 185, 10, backdrop.ringColor);
    drawFourPointStar(ctx, 845, 225, 12, backdrop.ringColor);
  }

  // Soft, light floor shadow calibrated per backdrop and skin
  const baseShadowColor =
    backdrop.id === 'starlight'
      ? [10, 15, 28, 0.16]
      : backdrop.id === 'vermilion'
        ? [78, 22, 16, 0.1]
        : [92, 68, 52, 0.075];
  const shadowAlpha = Number((baseShadowColor[3] * adjust.shadowAlphaScale).toFixed(3));

  ctx.save();
  const shadowY = size * adjust.shadowY;
  const shadowGrad = ctx.createRadialGradient(
    size * 0.5,
    shadowY,
    16,
    size * 0.5,
    shadowY,
    adjust.shadowWidth,
  );
  shadowGrad.addColorStop(
    0,
    `rgba(${baseShadowColor[0]}, ${baseShadowColor[1]}, ${baseShadowColor[2]}, ${shadowAlpha})`,
  );
  shadowGrad.addColorStop(
    1,
    `rgba(${baseShadowColor[0]}, ${baseShadowColor[1]}, ${baseShadowColor[2]}, 0)`,
  );
  ctx.fillStyle = shadowGrad;
  ctx.beginPath();
  ctx.ellipse(size * 0.5, shadowY, adjust.shadowWidth, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Character sprite with optical centering (compensating for right-side tail)
  const img = await loadImage(imageSrc);
  const drawSize = size * adjust.scale;
  const offsetX = (size - drawSize) / 2 + adjust.offsetX;
  const offsetY = (size - drawSize) / 2 + adjust.offsetY;
  ctx.drawImage(img, offsetX, offsetY, drawSize, drawSize);

  // Optional 2027 seal stamp
  if (includeStamp) {
    const stampSize = 112;
    const sx = size - stampSize - 68;
    const sy = 68;
    ctx.save();
    ctx.fillStyle = backdrop.stampBg;
    drawRoundedRect(ctx, sx, sy, stampSize, stampSize, 18);
    ctx.fill();

    ctx.strokeStyle = backdrop.stampText;
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, sx + 8, sy + 8, stampSize - 16, stampSize - 16, 12);
    ctx.stroke();

    ctx.globalAlpha = 1;
    ctx.fillStyle = backdrop.stampText;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 34px "Noto Serif SC", "Songti SC", serif';
    ctx.fillText('丁未', sx + stampSize / 2, sy + 38);
    ctx.font = '600 22px "Noto Sans SC", "PingFang SC", sans-serif';
    ctx.fillText('2027', sx + stampSize / 2, sy + 78);
    ctx.restore();
  }

  return canvas.toDataURL('image/png');
}
