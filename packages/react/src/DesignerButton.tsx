import { forwardRef, useEffect, useImperativeHandle, useRef, type CSSProperties } from 'react';
import {
  DesignerButton as CoreDesignerButton,
  type DesignerButtonOptions,
  type DesignerButtonUpdate,
} from '@seatlayer/js/designer';

export interface DesignerButtonHandle {
  /** Open the Designer, as a press does. */
  open(): void;
  /** Close the Designer as its own Close button does: it saves first. */
  close(): void;
  /** The button on the page, if it is mounted. */
  getButton(): HTMLElement | null;
}

export interface DesignerButtonProps extends Omit<DesignerButtonOptions, 'container' | 'button' | 'className'> {
  /** Class of the element around the button. */
  className?: string;
  /** Style of the element around the button. */
  style?: CSSProperties;
  /** Extra classes for the button itself. */
  buttonClassName?: string;
}

/** The props as the button takes them: every one is named, so a prop taken away goes back to its default. */
function updateOf(props: DesignerButtonProps): DesignerButtonUpdate {
  return {
    session: props.session,
    label: props.label,
    accent: props.accent,
    className: props.buttonClassName,
    locale: props.locale,
    title: props.title,
    closeOnPublish: props.closeOnPublish,
    copilot: props.copilot,
    loadingTimeoutMs: props.loadingTimeoutMs,
    onReady: props.onReady,
    onSaved: props.onSaved,
    onPublished: props.onPublished,
    onClose: props.onClose,
    onError: props.onError,
  };
}

/**
 * The button that opens the Designer over the page. For a button of your own,
 * call `openDesigner({ session })` from its `onClick` instead.
 */
export const DesignerButton = forwardRef<DesignerButtonHandle, DesignerButtonProps>(
  function DesignerButton(props, ref) {
    const containerRef = useRef<HTMLSpanElement | null>(null);
    const buttonRef = useRef<CoreDesignerButton | null>(null);

    useEffect(() => {
      const button = new CoreDesignerButton({ ...updateOf(props), session: props.session, container: containerRef.current! });
      button.mount();
      buttonRef.current = button;
      return () => {
        button.destroy();
        buttonRef.current = null;
      };
      // Mounted once: every prop reaches the button through `update` below, and
      // an open Designer stays open while the page around it re-renders.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // After every render, so an inline callback or session function is never a stale one.
    useEffect(() => { buttonRef.current?.update(updateOf(props)); });

    useImperativeHandle(ref, () => ({
      open: () => { buttonRef.current?.open(); },
      close: () => { buttonRef.current?.close(); },
      getButton: () => buttonRef.current?.getButton() ?? null,
    }), []);

    return <span ref={containerRef} className={props.className} style={props.style} />;
  },
);
