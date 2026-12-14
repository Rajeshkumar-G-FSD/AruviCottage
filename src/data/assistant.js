/** Open the WhatsApp booking assistant from anywhere: openAssistant({ room: 'a4' }). */
export const ASSISTANT_EVENT = 'aruvi:assistant';
export const openAssistant = (detail = {}) => window.dispatchEvent(new CustomEvent(ASSISTANT_EVENT, { detail }));
