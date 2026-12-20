import { useEffect, useRef } from 'react';
import { NEW_YEAR_LETTER } from '../data/giftContent';
import { attachDialogFallbacks, closeDialogSmoothly } from '../utils/dialogHelper';

interface LetterModalProps {
  open: boolean;
  onClose: () => void;
}

export function LetterModal({ open, onClose }: LetterModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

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

  return (
    <dialog
      ref={dialogRef}
      className="paper-dialog letter-dialog"
      aria-labelledby="letterDialogTitle"
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <div className="dialog-header">
        <h2 id="letterDialogTitle">丁未新春贺信</h2>
        <button
          type="button"
          className="icon-close-btn"
          aria-label="关闭新年贺信"
          onClick={() => dialogRef.current && void closeDialogSmoothly(dialogRef.current)}
        >
          ×
        </button>
      </div>

      <article className="letter-sheet">
        <p className="letter-salutation">{NEW_YEAR_LETTER.salutation}</p>
        {NEW_YEAR_LETTER.paragraphs.map((paragraph, index) => (
          <p key={index} className="letter-paragraph">
            {paragraph}
          </p>
        ))}

        <footer className="letter-footer">
          <div className="letter-sign-block">
            <span className="letter-signature">{NEW_YEAR_LETTER.signature}</span>
            <span className="letter-date">{NEW_YEAR_LETTER.dateLabel}</span>
          </div>
          <span className="letter-seal" aria-hidden="true">
            羊年
            <br />
            大吉
          </span>
        </footer>
      </article>
    </dialog>
  );
}
