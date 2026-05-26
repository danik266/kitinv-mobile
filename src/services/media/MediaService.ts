import { PhraseRecord } from '@/types/production';

export class MediaService {
  getVideoPath(phrase: PhraseRecord) {
    return phrase.videoPath?.trim() || undefined;
  }

  getGestureKey(phrase: PhraseRecord) {
    return phrase.gestureKey?.trim() || phrase.mediaId?.trim() || undefined;
  }
}
