import { useLayoutEffect, useRef } from 'react';

export const viewportDialogPosition = 'fixed inset-x-0 top-[var(--dialog-top,0px)] bottom-[var(--dialog-bottom,0px)] !m-auto h-fit max-h-[calc(var(--dialog-height,100dvh)-1.5rem)] overflow-y-auto overscroll-contain';

export const useViewportDialog = () => {
  const ref = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const viewport = window.visualViewport;
    let frame = 0;

    const keepFocusedFieldVisible = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        const field = document.activeElement;
        if (
          !(field instanceof HTMLElement) ||
          !dialog.contains(field) ||
          !field.matches('textarea, input:not([type]), input:is([type="text"], [type="number"], [type="search"])')
        ) return;

        const bounds = dialog.getBoundingClientRect();
        const input = field.getBoundingClientRect();
        const top = bounds.top + 12;
        const bottom = bounds.bottom - 12;
        if (input.bottom > bottom) dialog.scrollTop += input.bottom - bottom;
        else if (input.top < top) dialog.scrollTop += input.top - top;
      });
    };

    const updateViewport = () => {
      const top = viewport?.offsetTop ?? 0;
      const height = viewport?.height ?? window.innerHeight;
      const bottom = Math.max(0, window.innerHeight - top - height);
      dialog.style.setProperty('--dialog-top', `${top}px`);
      dialog.style.setProperty('--dialog-bottom', `${bottom}px`);
      dialog.style.setProperty('--dialog-height', `${height}px`);
      keepFocusedFieldVisible();
    };

    updateViewport();
    dialog.showModal();
    keepFocusedFieldVisible();
    dialog.addEventListener('focusin', keepFocusedFieldVisible);
    window.addEventListener('resize', updateViewport);
    viewport?.addEventListener('resize', updateViewport);
    viewport?.addEventListener('scroll', updateViewport);
    return () => {
      window.cancelAnimationFrame(frame);
      dialog.removeEventListener('focusin', keepFocusedFieldVisible);
      window.removeEventListener('resize', updateViewport);
      viewport?.removeEventListener('resize', updateViewport);
      viewport?.removeEventListener('scroll', updateViewport);
      dialog.close();
    };
  }, []);

  return ref;
};
