import { For, Show, createSignal, onMount } from 'solid-js';
import {
  CUSTOM_AUDIO_STORAGE_KEY,
  DISABLE_SOUND_STORAGE_KEY,
  MAX_AUDIO_SIZE_BYTES,
  type StoredCustomAudio,
} from '../shared/custom-audio';
import './App.css';

interface PresetSound {
  label: string;
  fileName: string;
}

const PRESET_SOUNDS: PresetSound[] = [
  { label: 'Donald', fileName: 'donald.wav' },
  { label: 'Uuuud', fileName: 'ouuuuuh.wav' },
  { label: 'Angry Donald', fileName: 'angry_donald.wav' },
];

function readBlobAsDataUrl(file: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.readAsDataURL(file);
  });
}

function App() {
  const [savedAudio, setSavedAudio] = createSignal<StoredCustomAudio | null>(
    null,
  );
  const [isSoundDisabled, setIsSoundDisabled] = createSignal(false);
  const [errorMessage, setErrorMessage] = createSignal<string | null>(null);
  const [isSaving, setIsSaving] = createSignal(false);
  const saveAudio = async (payload: StoredCustomAudio) => {
    await browser.storage.local.set({ [CUSTOM_AUDIO_STORAGE_KEY]: payload });
    setSavedAudio(payload);
  };

  const loadSavedAudio = async () => {
    const result = await browser.storage.local.get([
      CUSTOM_AUDIO_STORAGE_KEY,
      DISABLE_SOUND_STORAGE_KEY,
    ]);
    const value = result[CUSTOM_AUDIO_STORAGE_KEY] as StoredCustomAudio | undefined;
    const disableSound = result[DISABLE_SOUND_STORAGE_KEY] as boolean | undefined;
    setSavedAudio(value ?? null);
    setIsSoundDisabled(Boolean(disableSound));
  };

  onMount(() => {
    void loadSavedAudio();
  });

  const handleFileChange = async (event: Event) => {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';

    if (!file) {
      return;
    }

    setErrorMessage(null);

    if (!file.type.startsWith('audio/')) {
      setErrorMessage('Please select a valid audio file.');
      return;
    }

    if (file.size > MAX_AUDIO_SIZE_BYTES) {
      setErrorMessage('File is too large. Choose an audio file up to 8 MB.');
      return;
    }

    setIsSaving(true);

    try {
      const dataUrl = await readBlobAsDataUrl(file);
      const payload: StoredCustomAudio = {
        dataUrl,
        fileName: file.name,
        mimeType: file.type,
      };
      await saveAudio(payload);
    } catch {
      setErrorMessage('Failed to save file.');
    } finally {
      setIsSaving(false);
    }
  };

  const handlePresetSelect = async (preset: PresetSound) => {
    setErrorMessage(null);
    setIsSaving(true);

    try {
      const presetUrl = new URL(preset.fileName, window.location.href).toString();
      const response = await fetch(presetUrl);
      if (!response.ok) {
        throw new Error('Could not load preset');
      }

      const blob = await response.blob();
      const dataUrl = await readBlobAsDataUrl(blob);
      const payload: StoredCustomAudio = {
        dataUrl,
        fileName: preset.fileName,
        mimeType: blob.type || 'audio/wav',
      };

      await saveAudio(payload);
    } catch {
      setErrorMessage('Failed to load selected preset.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleClear = async () => {
    await browser.storage.local.remove(CUSTOM_AUDIO_STORAGE_KEY);
    setSavedAudio(null);
    setErrorMessage(null);
  };

  const handleDisableSoundChange = async (event: Event) => {
    const input = event.currentTarget as HTMLInputElement;
    const disabled = input.checked;
    setIsSoundDisabled(disabled);
    await browser.storage.local.set({ [DISABLE_SOUND_STORAGE_KEY]: disabled });
  };

  return (
    <main class="app">
      <h1>Calm Hilda</h1>
      <p class="description">
        Use one of the built-in sounds, upload your own replacement, or mute
        all page audio.
      </p>

      <label class="disable-sound-toggle">
        <input
          type="checkbox"
          checked={isSoundDisabled()}
          onChange={handleDisableSoundChange}
        />
        <span>Disable sound</span>
      </label>

      <p class="section-title">Built-in sounds</p>
      <div class="preset-grid">
        <For each={PRESET_SOUNDS}>
          {(preset) => (
            <button
              class="preset-button"
              classList={{ active: savedAudio()?.fileName === preset.fileName }}
              type="button"
              onClick={() => void handlePresetSelect(preset)}
              disabled={isSaving()}
            >
              <span class="preset-name">{preset.label}</span>
              <span class="preset-file">{preset.fileName}</span>
            </button>
          )}
        </For>
      </div>

      <label class="upload-label">
        <span>{isSaving() ? 'Saving…' : 'Upload custom file'}</span>
        <input
          type="file"
          accept="audio/*"
          onChange={handleFileChange}
          disabled={isSaving()}
        />
      </label>

      <Show
        when={savedAudio()}
        fallback={
          <p class="note">
            No sound selected yet.
          </p>
        }
      >
        {(audio) => (
          <div class="file-box">
            <div class="file-name">{audio().fileName}</div>
            <button class="clear-button" type="button" onClick={handleClear}>
              Clear selected sound
            </button>
          </div>
        )}
      </Show>

      <Show when={errorMessage()}>
        {(message) => <p class="error">{message()}</p>}
      </Show>

      <div class="note">
        Refresh the page to hear changes immediately on all audio elements.
      </div>
    </main>
  );
}

export default App;
