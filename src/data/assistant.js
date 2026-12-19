/** Open the WhatsApp booking assistant from anywhere: openAssistant({ room: 'valley' }). */
export const ASSISTANT_EVENT = 'aruvi:assistant';
export const ASSISTANT_CLOSE_EVENT = 'aruvi:assistant-close';
/** Fired by the assistant whenever it opens or closes: event.detail.open. */
export const ASSISTANT_STATE_EVENT = 'aruvi:assistant-state';

export const openAssistant = (detail = {}) => window.dispatchEvent(new CustomEvent(ASSISTANT_EVENT, { detail }));
export const closeAssistant = () => window.dispatchEvent(new CustomEvent(ASSISTANT_CLOSE_EVENT));
