/**
 * `@seatlayer/react/designer` — the Designer for a platform's own organisers:
 * the button, the popup it opens, and the inline frame.
 *
 * Imports from `@seatlayer/js/designer` only, as `./manager` does from
 * `@seatlayer/js/manager`, so a page that has the button never pays for the
 * seat map a buyer uses.
 */
export { DesignerButton } from './DesignerButton';
export type { DesignerButtonHandle, DesignerButtonProps } from './DesignerButton';
export { openDesigner } from '@seatlayer/js/designer';
export type {
  DesignerCloseResult,
  DesignerPopup,
  DesignerSession,
  DesignerSessionRequest,
  DesignerSessionSource,
  EmbeddedDesignerMessage,
  OpenDesignerOptions,
} from '@seatlayer/js/designer';
