import { createApp, type App as VueApp } from 'vue';
import ContentApp from './App.vue';
import './style.css';
import { ECOMMERCE_MATCH_PATTERNS } from '@/utils/constants';

export default defineContentScript({
  matches: ECOMMERCE_MATCH_PATTERNS,
  cssInjectionMode: 'ui',

  async main(ctx) {
    const ui = await createShadowRootUi(ctx, {
      name: 'product-tts-widget',
      position: 'overlay',
      zIndex: 2147483647,
      alignment: 'bottom-right',
      onMount(container) {
        const wrapper = document.createElement('div');
        wrapper.id = 'product-tts-root';
        container.append(wrapper);

        const app = createApp(ContentApp);
        app.mount(wrapper);
        return app;
      },
      onRemove(app?: VueApp) {
        app?.unmount();
      },
    });

    ui.mount();
  },
});
