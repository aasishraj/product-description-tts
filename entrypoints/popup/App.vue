<script lang="ts" setup>
import { ref, onMounted } from 'vue';
import { preferredLanguage } from '@/utils/storage';
import { LANGUAGES, type LanguageCode } from '@/utils/constants';
import { hasRequiredKeys } from '@/utils/env';

// ─── State ──────────────────────────────────────────────────────────────────

const language = ref<LanguageCode>('hi-IN');
const keysConfigured = hasRequiredKeys();

// ─── Lifecycle ──────────────────────────────────────────────────────────────

onMounted(async () => {
  language.value = await preferredLanguage.getValue();
});

// ─── Actions ────────────────────────────────────────────────────────────────

async function onLanguageChange() {
  await preferredLanguage.setValue(language.value);
}
</script>

<template>
  <div class="popup">
    <!-- Header -->
    <header class="header">
      <div class="header-icon">
        <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
          <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>
        </svg>
      </div>
      <div>
        <h1>Product Voice</h1>
        <p class="subtitle">Listen to product details in your language</p>
      </div>
    </header>

    <!-- API key warning -->
    <div v-if="!keysConfigured" class="warning">
      API keys are missing. Rebuild with a <code>.env</code> file — see <code>.env.example</code>.
    </div>

    <!-- Language Selection -->
    <section class="section">
      <label class="label">Language</label>
      <select v-model="language" @change="onLanguageChange" class="select">
        <option v-for="(lang, code) in LANGUAGES" :key="code" :value="code">
          {{ lang.nativeLabel }} — {{ lang.label }}
        </option>
      </select>
    </section>

    <!-- Instructions -->
    <div class="instructions">
      <h3>How to use</h3>
      <ol>
        <li>Visit any product page on Amazon, Flipkart, etc.</li>
        <li>Click the <strong>speaker button</strong> in the bottom-right corner</li>
        <li>Press <strong>Listen to Description</strong> or ask a question via voice</li>
      </ol>
    </div>
  </div>
</template>
