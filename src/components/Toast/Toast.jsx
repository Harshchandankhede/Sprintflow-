import { useApp } from '../../context/AppContext';
import { CheckCircle, AlertTriangle, XCircle, X } from 'lucide-react';

const ICONS = {
  success: <CheckCircle size={16} />,
  warning: <AlertTriangle size={16} />,
  error:   <XCircle size={16} />,
};

export default function Toast() {
  const { state, dispatch } = useApp();
  if (!state.notification) return null;

  const { message, type } = state.notification;

  return (
    <div className={`toast toast-${type}`} role="alert" aria-live="polite">
      {ICONS[type] || ICONS.success}
      <span style={{ flex: 1 }}>{message}</span>
      <button
        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', display: 'flex', padding: 2 }}
        onClick={() => dispatch({ type: 'CLEAR_NOTIFICATION' })}
        aria-label="Dismiss"
      >
        <X size={14} />
      </button>
    </div>
  );
}
