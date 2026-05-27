import {
  CUSTOM_AUDIO_STORAGE_KEY,
  DISABLE_SOUND_STORAGE_KEY,
  type StoredCustomAudio,
} from './shared/custom-audio';

let customAudioDataUrl: string | null = null;
let isSoundDisabled = false;

function applyCustomAudio(audio: HTMLAudioElement, dataUrl: string) {
  if (
    audio.dataset.customAudioValue === dataUrl &&
    audio.src === dataUrl
  ) {
    return;
  }

  const wasPlaying = !audio.paused;
  audio.dataset.customAudioValue = dataUrl;
  audio.src = dataUrl;
  audio.load();

  if (wasPlaying) {
    void audio.play().catch(() => undefined);
  }
}

function applyMutedPreference(audio: HTMLAudioElement) {
  if (isSoundDisabled) {
    if (audio.dataset.calmHildaPreviousMuted === undefined) {
      audio.dataset.calmHildaPreviousMuted = audio.muted ? '1' : '0';
    }
    audio.muted = true;
    return;
  }

  if (audio.dataset.calmHildaPreviousMuted !== undefined) {
    audio.muted = audio.dataset.calmHildaPreviousMuted === '1';
    delete audio.dataset.calmHildaPreviousMuted;
  }
}

function applyConfiguredAudio(audio: HTMLAudioElement) {
  applyMutedPreference(audio);

  if (isSoundDisabled || !customAudioDataUrl) {
    return;
  }

  applyCustomAudio(audio, customAudioDataUrl);
}

function applyToAllAudioElements() {
  const audioElements = document.querySelectorAll('audio');
  for (const audio of audioElements) {
    applyConfiguredAudio(audio);
  }
}

function handleMutations(mutations: MutationRecord[]) {
  for (const mutation of mutations) {
    if (mutation.type === 'childList') {
      for (const node of mutation.addedNodes) {
        if (!(node instanceof Element)) {
          continue;
        }

        if (node instanceof HTMLAudioElement) {
          applyConfiguredAudio(node);
        }

        const nestedAudioElements = node.querySelectorAll('audio');
        for (const audio of nestedAudioElements) {
          applyConfiguredAudio(audio);
        }
      }
    }

    if (mutation.type === 'attributes') {
      const target = mutation.target;
      if (!(target instanceof Element)) {
        continue;
      }

      if (target instanceof HTMLAudioElement) {
        applyConfiguredAudio(target);
      } else if (target instanceof HTMLSourceElement) {
        const parentAudio = target.closest('audio');
        if (parentAudio) {
          applyConfiguredAudio(parentAudio);
        }
      }
    }
  }
}

async function loadStoredSettings() {
  const result = await browser.storage.local.get([
    CUSTOM_AUDIO_STORAGE_KEY,
    DISABLE_SOUND_STORAGE_KEY,
  ]);
  const storedAudio = result[CUSTOM_AUDIO_STORAGE_KEY] as
    | StoredCustomAudio
    | undefined;
  const disableSoundValue = result[DISABLE_SOUND_STORAGE_KEY] as
    | boolean
    | undefined;
  customAudioDataUrl = storedAudio?.dataUrl ?? null;
  isSoundDisabled = Boolean(disableSoundValue);
  applyToAllAudioElements();
}

export default defineContentScript({
  matches: [
    'https://watchmen.prod.nomagic.io/*',
    'https://watchmen.staging.nomagic.io/*',
  ],
  main() {
    void loadStoredSettings();

    const observer = new MutationObserver(handleMutations);
    if (document.documentElement) {
      observer.observe(document.documentElement, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['src'],
      });
    }

    browser.storage.onChanged.addListener((changes, areaName) => {
      if (areaName !== 'local') {
        return;
      }

      let shouldReapply = false;

      if (changes[CUSTOM_AUDIO_STORAGE_KEY]) {
        const newValue = changes[CUSTOM_AUDIO_STORAGE_KEY].newValue as
          | StoredCustomAudio
          | undefined;
        customAudioDataUrl = newValue?.dataUrl ?? null;
        shouldReapply = true;
      }

      if (changes[DISABLE_SOUND_STORAGE_KEY]) {
        isSoundDisabled = Boolean(changes[DISABLE_SOUND_STORAGE_KEY].newValue);
        shouldReapply = true;
      }

      if (shouldReapply) {
        applyToAllAudioElements();
      }
    });
  },
});