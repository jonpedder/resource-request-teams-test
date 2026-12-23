// This Teams test copy uses live services, so it blocks edits, workflow changes and workflow notifications.
const readOnlyMessage = 'Edits and workflow changes are disabled in this Teams test copy.';
const featureEdit = /\/(?:addFeatures|updateFeatures|deleteFeatures|applyEdits|calculate|append|addAttachment|updateAttachment|deleteAttachments)\/?$/i;
const portalContentEdit = /\/sharing\/rest\/content\/.*\/(?:addItem|updateItem|delete|deleteItems|share|unshare|shareItems|unshareItems)\/?$/i;
const workflowHost = /(?:^|\.)workflow\.arcgis\.com$/i;

export function assertReadOnlyRequest(url, method = 'GET') {
  const verb = String(method || 'GET').toUpperCase();
  const { hostname, pathname } = new URL(String(url), globalThis.location?.href);
  if (workflowHost.test(hostname)) {
    if (verb === 'GET' || verb === 'HEAD') return;
    if (verb === 'POST' && /\/jobs\/search\/?$/i.test(pathname)) return;
    throw new Error(readOnlyMessage);
  }
  if (featureEdit.test(pathname) || portalContentEdit.test(pathname)) throw new Error(readOnlyMessage);
}

export function installReadOnlyGuard(target = globalThis) {
  if (target.__resourceRequestReadOnly) return;
  target.__resourceRequestReadOnly = true;
  const originalFetch = target.fetch;
  if (typeof originalFetch === 'function') {
    target.fetch = function readOnlyFetch(input, init) {
      try {
        const isRequest = typeof target.Request === 'function' && input instanceof target.Request;
        assertReadOnlyRequest(isRequest ? input.url : input, init?.method || (isRequest ? input.method : 'GET'));
      } catch (error) {
        return Promise.reject(error);
      }
      return originalFetch.call(this ?? target, input, init);
    };
  }
  const OriginalWebSocket = target.WebSocket;
  if (typeof OriginalWebSocket === 'function') {
    target.WebSocket = class ReadOnlyWebSocket extends OriginalWebSocket {
      constructor(url, protocols) {
        if (workflowHost.test(new URL(String(url), target.location?.href).hostname)) throw new Error(readOnlyMessage);
        super(url, protocols);
      }
    };
  }
}

installReadOnlyGuard();
