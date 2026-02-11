<script lang="ts" setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { AudioRecorder, playAudioBase64, stopAudio } from '@/utils/audio';
import type { BackgroundMessage } from '@/utils/messages';
import { LANGUAGES, type LanguageCode } from '@/utils/constants';
import { preferredLanguage } from '@/utils/storage';

// ─── State ──────────────────────────────────────────────────────────────────

const isExpanded = ref(false);
const status = ref<string>('');
const isLoading = ref(false);
const isRecording = ref(false);
const selectedLanguage = ref<LanguageCode>('hi-IN');
const currentUrl = ref(window.location.href);

const recorder = new AudioRecorder();
let currentAudio: HTMLAudioElement | null = null;

// ─── Lifecycle ──────────────────────────────────────────────────────────────

onMounted(async () => {
  selectedLanguage.value = await preferredLanguage.getValue();
  browser.runtime.onMessage.addListener(handleBackgroundMessage);
});

onUnmounted(() => {
  browser.runtime.onMessage.removeListener(handleBackgroundMessage);
  recorder.cancel();
  if (currentAudio) stopAudio(currentAudio);
});

// ─── Message Handler ────────────────────────────────────────────────────────

function handleBackgroundMessage(message: BackgroundMessage) {
  switch (message.type) {
    case 'STATUS_UPDATE':
      status.value = message.message;
      isLoading.value = message.status !== 'idle';
      break;

    case 'AUDIO_READY':
      status.value = 'Playing audio...';
      isLoading.value = false;
      currentAudio = playAudioBase64(message.audioBase64, 'audio/wav');
      currentAudio.onended = () => {
        status.value = '';
        isLoading.value = false;
      };
      break;

    case 'ERROR':
      status.value = `Error: ${message.message}`;
      isLoading.value = false;
      setTimeout(() => { status.value = ''; }, 5000);
      break;
  }
}

// ─── Actions ────────────────────────────────────────────────────────────────

function togglePanel() {
  isExpanded.value = !isExpanded.value;
}

function listenToDescription() {
  if (isLoading.value) return;
  isLoading.value = true;
  status.value = 'Starting...';
  browser.runtime.sendMessage({
    type: 'SCRAPE_AND_SPEAK',
    url: window.location.href,
  });
}

async function toggleRecording() {
  if (isRecording.value) {
    isRecording.value = false;
    isLoading.value = true;
    status.value = 'Processing your question...';

    try {
      const audioBase64 = await recorder.stop();
      browser.runtime.sendMessage({
        type: 'ASK_AND_SPEAK',
        url: window.location.href,
        audioBase64,
      });
    } catch {
      status.value = 'Failed to record audio';
      isLoading.value = false;
    }
  } else {
    try {
      await recorder.start();
      isRecording.value = true;
      status.value = 'Listening... tap mic again to stop';
    } catch {
      status.value = 'Microphone access denied';
      setTimeout(() => { status.value = ''; }, 3000);
    }
  }
}

function stopPlayback() {
  if (currentAudio) {
    stopAudio(currentAudio);
    currentAudio = null;
  }
  isLoading.value = false;
  status.value = '';
}

async function onLanguageChange(event: Event) {
  const target = event.target as HTMLSelectElement;
  selectedLanguage.value = target.value as LanguageCode;
  await preferredLanguage.setValue(selectedLanguage.value);
}
</script>

<template>
  <div class="tts-widget">
    <!-- Main FAB -->
    <button
      class="tts-fab"
      :class="{ 'is-active': isExpanded, 'is-loading': isLoading }"
      @click="togglePanel"
      :title="isExpanded ? 'Close' : 'Listen to product details'"
    >
      <svg v-if="!isExpanded" viewBox="0 0 24 24" width="28" height="28" fill="currentColor">
        <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>
      </svg>
      <svg v-else viewBox="0 0 24 24" width="28" height="28" fill="currentColor">
        <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
      </svg>
    </button>

    <!-- Expanded Panel -->
    <Transition name="panel">
      <div v-if="isExpanded" class="tts-panel">
        <!-- Language selector -->
        <div class="tts-language">
          <select :value="selectedLanguage" @change="onLanguageChange" class="tts-select">
            <option v-for="(lang, code) in LANGUAGES" :key="code" :value="code">
              {{ lang.nativeLabel }} ({{ lang.label }})
            </option>
          </select>
        </div>

        <!-- Current URL -->
        <div class="tts-url" :title="currentUrl">
          {{ currentUrl }}
        </div>

        <!-- Action buttons -->
        <div class="tts-actions">
          <button
            class="tts-btn tts-btn-primary"
            :disabled="isLoading"
            @click="listenToDescription"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
              <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z"/>
            </svg>
            Listen to Description
          </button>

          <button
            class="tts-btn"
            :class="{ 'tts-btn-recording': isRecording }"
            :disabled="isLoading && !isRecording"
            @click="toggleRecording"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
              <path d="M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z"/>
            </svg>
            {{ isRecording ? 'Stop & Ask' : 'Ask a Question' }}
          </button>
        </div>

        <!-- Stop button -->
        <button
          v-if="currentAudio"
          class="tts-btn tts-btn-stop"
          @click="stopPlayback"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
            <path d="M6 6h12v12H6z"/>
          </svg>
          Stop
        </button>

        <!-- Status bar -->
        <div v-if="status" class="tts-status">
          <div v-if="isLoading" class="tts-spinner" />
          <span>{{ status }}</span>
        </div>
      </div>
    </Transition>
  </div>
</template>
