import { useEffect, useRef, useState } from 'react';
import {
  AVATAR_BACKDROPS,
  type AvatarBackdropOption,
  type CharacterSkin,
} from '../data/giftContent';
import { renderAvatarDataUrl } from '../utils/avatarGenerator';
import { attachDialogFallbacks, closeDialogSmoothly } from '../utils/dialogHelper';

interface AvatarModalProps {
  open: boolean;
  skin: CharacterSkin;
  onClose: () => void;
}

export function AvatarModal({ open, skin, onClose }: AvatarModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [backdrop, setBackdrop] = useState<AvatarBackdropOption>(AVATAR_BACKDROPS[0]);
  const [includeStamp, setIncludeStamp] = useState(true);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [rendering, setRendering] = useState(false);
  const [renderError, setRenderError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const detach = attachDialogFallbacks(dialog);
    const handleNativeClose = () => onClose();
    dialog.addEventListener('close', handleNativeClose);
    return () => {
      detach();
      dialog.removeEventListener('close', handleNativeClose);
    };
  }, [onClose]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      void closeDialogSmoothly(dialog);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setRendering(true);
    setRenderError(null);
    void renderAvatarDataUrl({
      imageSrc: skin.image,
      backdrop,
      includeStamp,
      adjust: skin.avatarAdjust,
    })
      .then((url) => {
        if (active) setPreviewUrl(url);
      })
      .catch(() => {
        if (active) {
          setRenderError('头像绘制失败，请检查网络连接或点击重试');
        }
      })
      .finally(() => {
        if (active) setRendering(false);
      });
    return () => {
      active = false;
    };
  }, [open, skin.image, skin.avatarAdjust, backdrop, includeStamp, retryToken]);

  const handleDownload = () => {
    if (!previewUrl) return;
    const link = document.createElement('a');
    link.href = previewUrl;
    link.download = `田鼠先生-2027羊年头像-${skin.id}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <dialog
      ref={dialogRef}
      className="paper-dialog avatar-dialog"
      aria-labelledby="avatarDialogTitle"
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <div className="dialog-header">
        <h2 id="avatarDialogTitle">2027 专属微信头像</h2>
        <button
          type="button"
          className="icon-close-btn"
          aria-label="关闭头像预览"
          onClick={() => dialogRef.current && void closeDialogSmoothly(dialogRef.current)}
        >
          ×
        </button>
      </div>

      <div className="avatar-preview-wrap">
        {renderError ? (
          <div className="avatar-preview-error">
            <p>{renderError}</p>
            <button
              type="button"
              className="text-action-btn"
              onClick={() => setRetryToken((t) => t + 1)}
            >
              重新绘制
            </button>
          </div>
        ) : previewUrl ? (
          <img
            src={previewUrl}
            alt={`田鼠先生 ${skin.name} 2027 专属头像`}
            className="avatar-preview-img"
            width={320}
            height={320}
          />
        ) : (
          <div className="avatar-preview-placeholder">正在绘制高清头像...</div>
        )}
      </div>

      <p className="avatar-save-tip">
        手机微信可直接长按上方图片保存至相册，电脑端可点击下方下载原图。
      </p>

      <div className="avatar-controls">
        <div className="control-row">
          <span className="control-label">底色风格</span>
          <div className="segmented-control" role="radiogroup" aria-label="头像底色风格">
            {AVATAR_BACKDROPS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={backdrop.id === item.id}
                className={`segmented-item ${backdrop.id === item.id ? 'is-active' : ''}`}
                onClick={() => setBackdrop(item)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <label className="stamp-toggle">
          <input
            type="checkbox"
            checked={includeStamp}
            onChange={(e) => setIncludeStamp(e.target.checked)}
          />
          <span>加盖“丁未 2027”贺岁小印章</span>
        </label>
      </div>

      <div className="dialog-footer">
        <button
          type="button"
          className="btn-primary"
          onClick={handleDownload}
          disabled={rendering || !previewUrl}
        >
          下载高清原图（1024×1024）
        </button>
      </div>
    </dialog>
  );
}
