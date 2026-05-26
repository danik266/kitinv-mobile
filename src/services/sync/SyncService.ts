export interface SyncStatus {
  state: 'offline-ready' | 'not-configured';
  message: string;
}

export class SyncService {
  async getStatus(): Promise<SyncStatus> {
    return {
      state: 'not-configured',
      message: 'Backend sync is not connected. Local phrases, settings, favorites, and statistics stay on this device.',
    };
  }

  async syncNow(): Promise<SyncStatus> {
    return this.getStatus();
  }
}
