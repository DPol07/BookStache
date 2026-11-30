import { useLayoutEffect, useRef } from 'react';

const dialogSelector = '[role="dialog"][aria-modal="true"]';
const controls = 'a[href], button, input, select, textarea, [tabindex]';

function canFocus(element) {
  return element?.isConnected && !element.matches(':disabled') && element.getClientRects().length > 0;
}

export default function useDialogFocus(dialogKey) {
  const lastControl = useRef(new WeakMap());
  const wasOpen = useRef(false);

  useLayoutEffect(() => {
    // React can autofocus a newly mounted field before this hook sees the new dialog.
    // Remember the launcher in its own layer while the user is interacting with it.
    function rememberControl(event) {
      const control = event.target.closest?.(controls);
      if (control && !control.matches(dialogSelector)) {
        const layer = control.closest(dialogSelector) || document.body;
        lastControl.current.set(layer, control);
      }
    }

    document.addEventListener('focusin', rememberControl);
    document.addEventListener('pointerdown', rememberControl, true);
    return () => {
      document.removeEventListener('focusin', rememberControl);
      document.removeEventListener('pointerdown', rememberControl, true);
    };
  }, []);

  useLayoutEffect(() => {
    if (!dialogKey) {
      if (wasOpen.current) {
        const launcher = lastControl.current.get(document.body);
        const target = canFocus(launcher) ? launcher : document.querySelector('main button, header button');
        target?.focus({ preventScroll: true });
      }
      wasOpen.current = false;
      return;
    }

    const dialog = document.querySelector(`${dialogSelector}[data-dialog="${dialogKey}"]`);
    if (!dialog) return;
    wasOpen.current = true;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const siblings = Array.from(dialog.parentElement.children).filter(element => element !== dialog && !element.inert);
    siblings.forEach(element => { element.inert = true; });

    if (!dialog.contains(document.activeElement)) {
      const previous = lastControl.current.get(dialog);
      const target = canFocus(previous) ? previous : dialog;
      target.focus({ preventScroll: true });
    }

    function onKeyDown(event) {
      if (event.defaultPrevented || event.isComposing) return;
      if (event.key === 'Escape') {
        const close = dialog.querySelector('[data-dialog-close]');
        if (close) {
          event.preventDefault();
          close.click();
        }
        return;
      }
      if (event.key !== 'Tab') return;

      const tabbable = Array.from(dialog.querySelectorAll(controls)).filter(element => element.tabIndex >= 0 && canFocus(element));
      const first = tabbable[0];
      const last = tabbable.at(-1);
      const active = document.activeElement;
      const atEdge = event.shiftKey ? active === first : active === last;
      if (!first || !tabbable.includes(active) || atEdge) {
        event.preventDefault();
        const next = event.shiftKey ? last : first;
        (next || dialog).focus();
      }
    }

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      siblings.forEach(element => { element.inert = false; });
      document.body.style.overflow = oldOverflow;
    };
  }, [dialogKey]);
}
