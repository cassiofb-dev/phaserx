import { GameObjects, Scene } from 'phaser';
import { STAGES, StorageManager } from '../engine/StorageManager';
import { SoundManager } from '../engine/SoundManager';

export class SoundModal {
    private scene: Scene;
    private container: GameObjects.Container;
    private playingPreviewKey: string = '';

    constructor(scene: Scene) {
        this.scene = scene;
        this.container = scene.add.container(0, 0);
        this.container.setDepth(200);
        this.container.setVisible(false);
        this.buildUI();
    }

    public buildUI() {
        this.container.removeAll(true);
        const width = this.scene.scale.width;
        const height = this.scene.scale.height;

        const backdrop = this.scene.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.85);
        backdrop.setInteractive();
        this.container.add(backdrop);

        const frameW = Math.min(760, width - 40);
        const frameH = Math.min(560, height - 40);
        const modalX = (width - frameW) / 2;
        const modalY = (height - frameH) / 2;

        const panel = this.scene.add.graphics();
        panel.fillStyle(0x0c0618, 0.95);
        panel.fillRect(modalX, modalY, frameW, frameH);
        panel.lineStyle(3, 0xff007f, 1.0);
        panel.strokeRect(modalX, modalY, frameW, frameH);
        this.container.add(panel);

        const title = this.scene.add.text(width / 2, modalY + 25, 'SOUNDTRACK & EFFECTS JUKEBOX', {
            fontFamily: 'Courier, monospace',
            fontSize: `${Math.min(20, Math.floor(frameW * 0.035))}px`,
            color: '#ff007f',
            fontStyle: 'bold'
        }).setOrigin(0.5);
        this.container.add(title);

        const data = StorageManager.getData();

        // Volume Sliders / Controls Section
        const volY = modalY + 55;

        // BGM Volume
        const bgmText = this.scene.add.text(modalX + 30, volY, `BGM: ${Math.round(data.bgmVolume * 100)}%`, {
            fontFamily: 'Courier, monospace',
            fontSize: '14px',
            color: '#ffffff'
        });
        this.container.add(bgmText);

        const bgmMinus = this.scene.add.text(modalX + 160, volY - 2, '[ - ]', {
            fontFamily: 'Courier, monospace', fontSize: '15px', color: '#ff007f', fontStyle: 'bold'
        }).setInteractive({ useHandCursor: true });
        bgmMinus.on('pointerdown', () => {
            const newVol = Math.max(0, +(data.bgmVolume - 0.1).toFixed(1));
            StorageManager.setVolumes(newVol, data.sfxVolume);
            SoundManager.getInstance().updateVolumes();
            this.buildUI();
        });
        this.container.add(bgmMinus);

        const bgmPlus = this.scene.add.text(modalX + 215, volY - 2, '[ + ]', {
            fontFamily: 'Courier, monospace', fontSize: '15px', color: '#00ff66', fontStyle: 'bold'
        }).setInteractive({ useHandCursor: true });
        bgmPlus.on('pointerdown', () => {
            const newVol = Math.min(1, +(data.bgmVolume + 0.1).toFixed(1));
            StorageManager.setVolumes(newVol, data.sfxVolume);
            SoundManager.getInstance().updateVolumes();
            this.buildUI();
        });
        this.container.add(bgmPlus);

        // SFX Volume
        const sfxText = this.scene.add.text(modalX + 340, volY, `SFX: ${Math.round(data.sfxVolume * 100)}%`, {
            fontFamily: 'Courier, monospace',
            fontSize: '14px',
            color: '#ffffff'
        });
        this.container.add(sfxText);

        const sfxMinus = this.scene.add.text(modalX + 470, volY - 2, '[ - ]', {
            fontFamily: 'Courier, monospace', fontSize: '15px', color: '#ff007f', fontStyle: 'bold'
        }).setInteractive({ useHandCursor: true });
        sfxMinus.on('pointerdown', () => {
            const newVol = Math.max(0, +(data.sfxVolume - 0.1).toFixed(1));
            StorageManager.setVolumes(data.bgmVolume, newVol);
            SoundManager.getInstance().updateVolumes();
            this.buildUI();
        });
        this.container.add(sfxMinus);

        const sfxPlus = this.scene.add.text(modalX + 525, volY - 2, '[ + ]', {
            fontFamily: 'Courier, monospace', fontSize: '15px', color: '#00ff66', fontStyle: 'bold'
        }).setInteractive({ useHandCursor: true });
        sfxPlus.on('pointerdown', () => {
            const newVol = Math.min(1, +(data.sfxVolume + 0.1).toFixed(1));
            StorageManager.setVolumes(data.bgmVolume, newVol);
            SoundManager.getInstance().updateVolumes();
            this.buildUI();
        });
        this.container.add(sfxPlus);

        // Soundtrack List
        const stHeader = this.scene.add.text(modalX + 30, modalY + 90, '--- SOUNDTRACK TRACKS ---', {
            fontFamily: 'Courier, monospace', fontSize: '14px', color: '#00f3ff', fontStyle: 'bold'
        });
        this.container.add(stHeader);

        const itemH = 34;
        let curY = modalY + 115;

        STAGES.forEach(stage => {
            const isPlayingThis = (this.playingPreviewKey === stage.trackKey);

            const trackLabel = this.scene.add.text(modalX + 40, curY, `${stage.title} - ${stage.trackName}`, {
                fontFamily: 'Courier, monospace',
                fontSize: '13px',
                color: isPlayingThis ? '#00ff66' : '#ffffff'
            });
            this.container.add(trackLabel);

            const btnText = this.scene.add.text(modalX + frameW - 130, curY, isPlayingThis ? '■ STOP' : '▶ PREVIEW', {
                fontFamily: 'Courier, monospace',
                fontSize: '13px',
                color: isPlayingThis ? '#ff0055' : '#00f3ff',
                fontStyle: 'bold'
            }).setInteractive({ useHandCursor: true });

            btnText.on('pointerdown', () => {
                if (isPlayingThis) {
                    SoundManager.getInstance().stopBGM();
                    this.playingPreviewKey = '';
                } else {
                    SoundManager.getInstance().playBGM(stage.trackKey);
                    this.playingPreviewKey = stage.trackKey;
                }
                this.buildUI();
            });
            this.container.add(btnText);

            curY += itemH;
        });

        // Sound Effects Section
        const sfxHeader = this.scene.add.text(modalX + 30, curY + 5, '--- SOUND EFFECTS TEST ---', {
            fontFamily: 'Courier, monospace', fontSize: '14px', color: '#ffea00', fontStyle: 'bold'
        });
        this.container.add(sfxHeader);

        const sfxList = [
            { name: '💥 ACCELERATION BOOM (freesound)', action: () => SoundManager.getInstance().playBoom() },
            { name: '🕹️ LANE SHIFT LASER', action: () => SoundManager.getInstance().playMoveSFX() },
            { name: '⚡ CRASH / HIT EXPLOSION', action: () => SoundManager.getInstance().playHitSFX() },
            { name: '🏆 VICTORY FANFARE', action: () => SoundManager.getInstance().playVictorySFX() }
        ];

        let sfxY = curY + 28;
        sfxList.forEach(sfx => {
            const sfxBtn = this.scene.add.text(modalX + 40, sfxY, `[ TEST ] ${sfx.name}`, {
                fontFamily: 'Courier, monospace',
                fontSize: '12px',
                color: '#ffea00'
            }).setInteractive({ useHandCursor: true });

            sfxBtn.on('pointerover', () => sfxBtn.setColor('#ffffff'));
            sfxBtn.on('pointerout', () => sfxBtn.setColor('#ffea00'));
            sfxBtn.on('pointerdown', () => sfx.action());

            this.container.add(sfxBtn);
            sfxY += 24;
        });

        // Close Button
        const closeBtn = this.scene.add.text(width / 2, modalY + frameH - 20, '[ CLOSE JUKEBOX ]', {
            fontFamily: 'Courier, monospace',
            fontSize: '16px',
            color: '#ff007f',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        closeBtn.setInteractive({ useHandCursor: true });
        closeBtn.on('pointerover', () => closeBtn.setColor('#ffffff'));
        closeBtn.on('pointerout', () => closeBtn.setColor('#ff007f'));
        closeBtn.on('pointerdown', () => {
            SoundManager.getInstance().playButtonClick();
            this.hide();
        });
        this.container.add(closeBtn);
    }

    public show() {
        this.buildUI();
        this.container.setVisible(true);
    }

    public hide() {
        this.container.setVisible(false);
    }
}
