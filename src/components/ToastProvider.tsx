import type React from 'react';
import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { Alert, AlertActionCloseButton, AlertGroup } from '@patternfly/react-core';

export type ToastVariant = 'success' | 'danger' | 'warning' | 'info' | 'custom';

/** What a caller passes to `addToast()`. */
export interface ToastOptions {
  /** Bold first line of the toast. */
  title: string;
  /** Color and icon. Defaults to "info". */
  variant?: ToastVariant;
  /** Optional body text under the title. */
  description?: React.ReactNode;
  /**
   * Milliseconds before the toast closes itself; `false` keeps it until dismissed.
   * PatternFly pauses the countdown while the pointer or focus is on the toast.
   * Defaults to the provider's `defaultTimeout`.
   */
  timeout?: number | false;
}

interface Toast extends ToastOptions {
  id: string;
}

interface ToastApi {
  /** Shows a toast and returns its id, which `removeToast()` accepts. */
  addToast: (toast: ToastOptions) => string;
  /** Closes one toast early. Unknown ids are ignored. */
  removeToast: (id: string) => void;
  /** Closes every toast. */
  clearToasts: () => void;
}

const ToastContext = createContext<ToastApi | null>(null);

/**
 * Toast functions from the nearest `ToastProvider`. Throws when there is none, so a
 * missing provider shows up straight away instead of toasts silently never appearing.
 */
export const useToast = (): ToastApi => {
  const api = useContext(ToastContext);
  if (!api) {
    throw new Error('useToast() must be used inside a <ToastProvider>');
  }
  return api;
};

interface ToastProviderProps {
  children?: React.ReactNode;
  /** Auto-close delay in milliseconds for toasts that don't set their own. Defaults to 8000. */
  defaultTimeout?: number | false;
  /** How many toasts are visible at once; the rest are summed up in an overflow line. Defaults to 4. */
  maxVisible?: number;
}

/**
 * Holds the list of toast notifications and renders them in a PatternFly toast
 * `AlertGroup` (top-right, announced to screen readers as a live region). Wrap the app
 * in it once and call `useToast()` anywhere below.
 */
export const ToastProvider: React.FC<ToastProviderProps> = ({ children, defaultTimeout = 8000, maxVisible = 4 }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(0);

  const removeToast = useCallback((id: string) => {
    setToasts((current) => current.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback((toast: ToastOptions) => {
    nextId.current += 1;
    const id = `toast-${nextId.current}`;
    setToasts((current) => [...current, { ...toast, id }]);
    return id;
  }, []);

  const clearToasts = useCallback(() => setToasts([]), []);

  const api = useMemo(() => ({ addToast, removeToast, clearToasts }), [addToast, removeToast, clearToasts]);

  // Newest toasts stay visible; older ones beyond the limit are counted in the overflow line.
  const visible = toasts.slice(-maxVisible);
  const hiddenCount = toasts.length - visible.length;

  return (
    <ToastContext.Provider value={api}>
      {children}
      <AlertGroup
        isToast
        isLiveRegion
        aria-label="Notifications"
        overflowMessage={
          hiddenCount > 0 ? `Dismiss ${hiddenCount} older notification${hiddenCount === 1 ? '' : 's'}` : ''
        }
        onOverflowClick={() => setToasts((current) => current.slice(-maxVisible))}
      >
        {visible.map(({ id, title, variant = 'info', description, timeout = defaultTimeout }) => (
          <Alert
            key={id}
            id={id}
            variant={variant}
            title={title}
            timeout={timeout}
            onTimeout={() => removeToast(id)}
            actionClose={
              <AlertActionCloseButton aria-label={`Close notification: ${title}`} onClose={() => removeToast(id)} />
            }
          >
            {description}
          </Alert>
        ))}
      </AlertGroup>
    </ToastContext.Provider>
  );
};
