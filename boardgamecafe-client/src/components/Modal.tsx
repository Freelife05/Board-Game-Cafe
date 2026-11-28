import type { FormEvent, ReactNode } from 'react';

interface Props {
  title: string;
  subtitle?: string;
  onClose: () => void;
  onSubmit: (e: FormEvent) => void;
  submitLabel?: string;
  children: ReactNode;
}

/** Form modal shared by the admin create/edit dialogs. */
export default function Modal({ title, subtitle, onClose, onSubmit, submitLabel = 'Save', children }: Props) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <form className="modal" role="dialog" aria-labelledby="modal-title" onSubmit={onSubmit} onClick={e => e.stopPropagation()}>
        <div className="modal-head">
          <h3 id="modal-title">{title}</h3>
          {subtitle && <p>{subtitle}</p>}
        </div>
        <div className="modal-body">{children}</div>
        <div className="modal-foot">
          <button type="button" onClick={onClose} className="btn btn--ghost">Cancel</button>
          <button type="submit" className="btn btn--primary">{submitLabel}</button>
        </div>
      </form>
    </div>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="field">
      <span className="label">{label}{hint && <span className="hint"> · {hint}</span>}</span>
      {children}
    </label>
  );
}
