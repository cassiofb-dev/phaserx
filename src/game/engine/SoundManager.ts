import { Scene } from 'phaser';
import { StorageManager } from './StorageManager';

export class SoundManager {
    private static instance: SoundManager;
    private scene!: Scene;
    private currentBgm: Phaser.Sound.BaseSound | null = null;
    private currentBgmKey: string = '';
    private audioCtx: AudioContext | null = null;
    private unlocked: boolean = false;

    private constructor() {
        const unlock = () => this.unlockAudioContext();
        window.addEventListener('pointerdown', unlock);
        window.addEventListener('keydown', unlock);
        window.addEventListener('click', unlock);
    }

    public static getInstance(): SoundManager {
        if (!SoundManager.instance) {
            SoundManager.instance = new SoundManager();
        }
        return SoundManager.instance;
    }

    public init(scene: Scene) {
        this.scene = scene;
        try {
            const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
            if (AudioCtxClass && !this.audioCtx) {
                this.audioCtx = new AudioCtxClass();
            }
        } catch (e) {
            console.warn('Web Audio API not supported', e);
        }
        this.unlockAudioContext();
    }

    public unlockAudioContext() {
        if (this.unlocked) return;
        try {
            if (this.scene && this.scene.sound) {
                const snd = this.scene.sound as unknown as { context?: AudioContext };
                if (snd && snd.context && snd.context.state === 'suspended') {
                    snd.context.resume();
                }
            }
            if (this.audioCtx && this.audioCtx.state === 'suspended') {
                this.audioCtx.resume();
            }
            this.unlocked = true;
        } catch (e) {
            // Ignore unlock errors
        }
    }

    public playBGM(key: string, loop: boolean = true, forceRestart: boolean = false) {
        this.unlockAudioContext();

        if (!forceRestart && this.currentBgmKey === key && this.currentBgm && this.currentBgm.isPlaying) {
            return;
        }

        this.stopBGM();

        const data = StorageManager.getData();
        if (this.scene && this.scene.cache && this.scene.cache.audio.exists(key)) {
            this.currentBgm = this.scene.sound.add(key, {
                loop,
                volume: data.bgmVolume
            });
            this.currentBgm.play();
            this.currentBgmKey = key;
        }
    }

    public pauseBGM() {
        if (this.currentBgm && 'pause' in this.currentBgm) {
            (this.currentBgm as Phaser.Sound.WebAudioSound).pause();
        }
    }

    public resumeBGM() {
        this.unlockAudioContext();
        if (this.currentBgm) {
            if ('resume' in this.currentBgm && (this.currentBgm as Phaser.Sound.WebAudioSound).isPaused) {
                (this.currentBgm as Phaser.Sound.WebAudioSound).resume();
            } else if (!this.currentBgm.isPlaying) {
                this.currentBgm.play();
            }
        }
    }

    public stopBGM() {
        if (this.currentBgm) {
            this.currentBgm.stop();
            this.currentBgm.destroy();
            this.currentBgm = null;
            this.currentBgmKey = '';
        }
    }

    public playBoom() {
        this.unlockAudioContext();
        const data = StorageManager.getData();
        if (this.scene && this.scene.cache && this.scene.cache.audio.exists('boom_sfx')) {
            this.scene.sound.play('boom_sfx', { volume: Math.min(1.0, data.sfxVolume * 1.2) });
        } else {
            this.playSyntheticBoom();
        }
    }

    public playMoveSFX() {
        this.unlockAudioContext();
        const data = StorageManager.getData();
        this.playTone(600, 1200, 0.08, 'sawtooth', data.sfxVolume * 0.4);
    }

    public playHitSFX() {
        this.unlockAudioContext();
        const data = StorageManager.getData();
        this.playNoise(0.25, data.sfxVolume * 0.8);
    }

    public playButtonClick() {
        this.unlockAudioContext();
        const data = StorageManager.getData();
        this.playTone(800, 400, 0.05, 'sine', data.sfxVolume * 0.5);
    }

    public playVictorySFX() {
        this.unlockAudioContext();
        const data = StorageManager.getData();
        const now = this.getAudioTime();
        if (!now) return;
        this.playNoteAt(440, now, 0.1, data.sfxVolume);
        this.playNoteAt(554.37, now + 0.1, 0.1, data.sfxVolume);
        this.playNoteAt(659.25, now + 0.2, 0.15, data.sfxVolume);
        this.playNoteAt(880, now + 0.35, 0.4, data.sfxVolume);
    }

    public playGameOverSFX() {
        this.unlockAudioContext();
        const data = StorageManager.getData();
        const now = this.getAudioTime();
        if (!now) return;
        this.playNoteAt(400, now, 0.15, data.sfxVolume, 'sawtooth');
        this.playNoteAt(350, now + 0.15, 0.15, data.sfxVolume, 'sawtooth');
        this.playNoteAt(300, now + 0.3, 0.2, data.sfxVolume, 'sawtooth');
        this.playNoteAt(200, now + 0.5, 0.5, data.sfxVolume, 'sawtooth');
    }

    public updateVolumes() {
        const data = StorageManager.getData();
        if (this.currentBgm && 'setVolume' in this.currentBgm) {
            (this.currentBgm as Phaser.Sound.WebAudioSound).setVolume(data.bgmVolume);
        }
    }

    private getAudioTime(): number | null {
        if (this.audioCtx) {
            if (this.audioCtx.state === 'suspended') {
                this.audioCtx.resume();
            }
            return this.audioCtx.currentTime;
        }
        return null;
    }

    private playTone(startFreq: number, endFreq: number, duration: number, type: OscillatorType = 'sine', volume: number = 0.5) {
        if (!this.audioCtx || volume <= 0) return;
        try {
            if (this.audioCtx.state === 'suspended') this.audioCtx.resume();
            const osc = this.audioCtx.createOscillator();
            const gain = this.audioCtx.createGain();

            osc.type = type;
            const now = this.audioCtx.currentTime;
            osc.frequency.setValueAtTime(startFreq, now);
            osc.frequency.exponentialRampToValueAtTime(Math.max(10, endFreq), now + duration);

            gain.gain.setValueAtTime(volume, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

            osc.connect(gain);
            gain.connect(this.audioCtx.destination);

            osc.start(now);
            osc.stop(now + duration);
        } catch (e) {
            // Ignore audio errors
        }
    }

    private playNoteAt(freq: number, startTime: number, duration: number, volume: number = 0.5, type: OscillatorType = 'square') {
        if (!this.audioCtx || volume <= 0) return;
        try {
            const osc = this.audioCtx.createOscillator();
            const gain = this.audioCtx.createGain();

            osc.type = type;
            osc.frequency.setValueAtTime(freq, startTime);

            gain.gain.setValueAtTime(volume, startTime);
            gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

            osc.connect(gain);
            gain.connect(this.audioCtx.destination);

            osc.start(startTime);
            osc.stop(startTime + duration);
        } catch (e) {
            // Ignore audio errors
        }
    }

    private playNoise(duration: number, volume: number = 0.5) {
        if (!this.audioCtx || volume <= 0) return;
        try {
            if (this.audioCtx.state === 'suspended') this.audioCtx.resume();
            const bufferSize = this.audioCtx.sampleRate * duration;
            const buffer = this.audioCtx.createBuffer(1, bufferSize, this.audioCtx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                data[i] = Math.random() * 2 - 1;
            }

            const noise = this.audioCtx.createBufferSource();
            noise.buffer = buffer;

            const gain = this.audioCtx.createGain();
            const now = this.audioCtx.currentTime;
            gain.gain.setValueAtTime(volume, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

            noise.connect(gain);
            gain.connect(this.audioCtx.destination);

            noise.start(now);
            noise.stop(now + duration);
        } catch (e) {
            // Ignore audio errors
        }
    }

    private playSyntheticBoom() {
        const data = StorageManager.getData();
        this.playTone(150, 20, 0.6, 'sawtooth', data.sfxVolume * 0.9);
        this.playNoise(0.5, data.sfxVolume * 0.7);
    }
}
