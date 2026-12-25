import * as Tone from 'tone';
import { isMediaReachable } from './media';

export class ToneManager {
  private static instance: ToneManager;
  private players: Map<string, Tone.Player> = new Map();
  /** The latest file asked for per id. An earlier one that arrives or fails late must not touch the player. */
  private loads: Map<string, { url: string }> = new Map();
  private volume: Tone.Volume;

  private constructor() {
    this.volume = new Tone.Volume(0).toDestination();
  }

  public static getInstance(): ToneManager {
    if (!ToneManager.instance) {
      ToneManager.instance = new ToneManager();
    }
    return ToneManager.instance;
  }

  public async start() {
    if (Tone.context.state !== 'running') {
      await Tone.start();
    }
    Tone.Transport.start();
  }

  public stop() {
    Tone.Transport.stop();
    this.stopAll();
  }

  public setTime(seconds: number) {
    Tone.Transport.seconds = seconds;
  }

  public async loadAudio(id: string, url: string) {
    if (!url) {
      this.removeAudio(id);
      return;
    }
    if (this.loads.get(id)?.url === url) return;

    this.removeAudio(id);
    const load = { url };
    this.loads.set(id, load);
    const player = new Tone.Player().connect(this.volume);
    try {
      // First check if the file exists and is actually audio
      if (!(await isMediaReachable(url))) {
        throw new Error(`Audio file not found: ${url}`);
      }
      await player.load(url);

      if (!player.buffer || !player.buffer.get()) {
        throw new Error(`Decoded buffer is empty for ${url}`);
      }
      if (this.loads.get(id) === load) this.players.set(id, player);
      else player.dispose();
    } catch (e) {
      player.dispose();
      if (this.loads.get(id) !== load) return;
      console.warn(`Failed to load audio: ${url}. Error: ${e instanceof Error ? e.message : String(e)}`);
      this.loads.delete(id);
    }
  }

  public removeAudio(id: string) {
    this.loads.delete(id);
    const player = this.players.get(id);
    if (player) {
      player.dispose();
      this.players.delete(id);
    }
  }

  public clearOrphanedPlayers(activeIds: Set<string>) {
    const currentIds = Array.from(this.loads.keys());
    currentIds.forEach(id => {
      if (!activeIds.has(id)) {
        this.removeAudio(id);
      }
    });
  }

  public isReady(id: string): boolean {
    const player = this.players.get(id);
    return !!(player && player.buffer.loaded);
  }

  public play(id: string, startTime: number = 0, duration?: number, loop: boolean = false, fadeIn: number = 0, onComplete?: () => void, delay: number = 0) {
    const player = this.players.get(id);
    if (!player) {
      if (onComplete) onComplete();
      return;
    }

    if (!player.buffer || !player.buffer.loaded || !player.buffer.get()) {
      console.warn(`Buffer for ${id} not ready or invalid`);
      if (onComplete) onComplete();
      return;
    }

    player.loop = loop;
    if (fadeIn > 0) {
      player.fadeIn = fadeIn;
    } else {
      player.fadeIn = 0;
    }

    // Handle completion
    if (onComplete && !loop) {
      player.onstop = () => {
        onComplete();
        player.onstop = () => {}; // Prevent multi-triggers
      };
    }

    try {
      if (duration && duration > 0) {
        // Convert milliseconds to seconds if duration is extremely large (e.g., > 1000), assuming it was passed in ms?
        // Actually, if it's passed as ms, let's convert it to seconds.
        const durationSecs = duration > 1000 ? duration / 1000 : duration;
        player.start(Tone.now() + delay, startTime, durationSecs);
      } else {
        player.start(Tone.now() + delay, startTime);
      }
    } catch (e) {
      console.error(`Error playing ${id}:`, e);
      if (onComplete) onComplete();
    }
  }

  public stopAudio(id: string, fadeOut: number = 0) {
    const player = this.players.get(id);
    if (player) {
      player.onstop = () => {};
      if (fadeOut > 0) {
        player.fadeOut = fadeOut;
        player.stop(Tone.now() + fadeOut);
      } else {
        player.fadeOut = 0;
        player.stop();
      }
    }
  }

  public stopAll() {
    this.players.forEach(p => {
      p.onstop = () => {};
      p.stop();
    });
  }

  public setVolume(val: number) {
    // val is 0-100
    this.volume.volume.value = Tone.gainToDb(val / 100);
  }

  public rampPlayerVolume(id: string, volume: number, rampTime: number = 1) {
    const player = this.players.get(id);
    if (player) {
      const db = Tone.gainToDb(volume / 100);
      player.volume.rampTo(db, rampTime);
    }
  }

  public async playSFX(url: string) {
    if (!url || url === 'None' || url === '') return;
    try {
      // Check if file exists first
      if (!(await isMediaReachable(url))) return;

      const player = new Tone.Player().toDestination();
      await player.load(url);
      
      if (player.buffer && player.buffer.loaded && player.buffer.get()) {
        player.start();
        player.onstop = () => player.dispose();
      } else {
        player.dispose();
      }
    } catch (e) {
      // Silent fail for SFX to avoid console spam
    }
  }

  public dispose() {
    this.stopAll();
    this.players.forEach(p => p.dispose());
    this.players.clear();
    this.loads.clear();
  }
}

export const toneManager = ToneManager.getInstance();
