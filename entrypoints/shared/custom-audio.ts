export const CUSTOM_AUDIO_STORAGE_KEY = 'customAudioFile';
export const DISABLE_SOUND_STORAGE_KEY = 'disableSound';
export const MAX_AUDIO_SIZE_BYTES = 8 * 1024 * 1024;

export interface StoredCustomAudio {
  dataUrl: string;
  fileName: string;
  mimeType: string;
}
