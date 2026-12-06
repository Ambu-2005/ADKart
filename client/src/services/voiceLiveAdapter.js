/**
 * Modular integration boundary for a future Gemini Live API bidirectional audio session.
 * Browser clients never hold long-lived Gemini API keys; live audio only activates after
 * fetching short-lived ephemeral session credentials from a protected backend endpoint.
 */
export class GeminiLiveAudioAdapter {
  constructor() {
    this.state = 'standby';
  }

  getCapabilities() {
    return {
      mode: 'WebSpeechAPI',
      liveApiReady: false,
      state: this.state
    };
  }

  async connectWithEphemeralToken() {
    throw new Error(
      'Gemini Live API real-time streaming is disabled in this phase. Using Web Speech API voice pipeline.'
    );
  }

  disconnect() {
    this.state = 'standby';
  }
}

export const voiceLiveAdapter = new GeminiLiveAudioAdapter();
