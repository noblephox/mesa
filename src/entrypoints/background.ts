import { defineBackground } from 'wxt/utils/define-background';

export default defineBackground(() => {
  console.log('[Mesa] Background worker initialized.');

  // TODO: Wire Chrome PAC proxy.settings engine and Firefox browser.proxy.onRequest engine
  // once core routing & tweak specs are finalized.
});
