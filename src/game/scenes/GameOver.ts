import { Scene } from 'phaser';
import { StageInfo, STAGES } from '../engine/StorageManager';
import { SoundManager } from '../engine/SoundManager';

export class GameOver extends Scene {
    private stage!: StageInfo;
    private survivalTime: number = 0;

    constructor() {
        super('GameOver');
    }

    init(data: { stage?: StageInfo; survivalTime?: number }) {
        this.stage = data?.stage || STAGES[0];
        this.survivalTime = data?.survivalTime || 0;
    }

    create() {
        const width = this.scale.width;
        const height = this.scale.height;

        this.add.rectangle(width / 2, height / 2, width, height, 0x07020a);

        // Glitch line background decoration
        const g = this.add.graphics();
        for (let i = 0; i < 15; i++) {
            const y = Math.random() * height;
            g.lineStyle(1, 0xff0055, Math.random() * 0.4);
            g.lineBetween(0, y, width, y);
        }

        // Title
        this.add.text(width / 2, height * 0.3, 'CRITICAL COLLISION', {
            fontFamily: 'Courier, monospace',
            fontSize: '52px',
            color: '#ff0055',
            fontStyle: 'bold',
            stroke: '#ff0000',
            strokeThickness: 4
        }).setOrigin(0.5);

        // Subtext
        this.add.text(width / 2, height * 0.42, 'SHIP DESTROYED - MISSION FAILED', {
            fontFamily: 'Courier, monospace',
            fontSize: '20px',
            color: '#ffffff',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        // Stats
        this.add.text(width / 2, height * 0.52, `SURVIVED: ${this.survivalTime} SECONDS IN ${this.stage.title}`, {
            fontFamily: 'Courier, monospace',
            fontSize: '16px',
            color: '#ffea00'
        }).setOrigin(0.5);

        // Retry Button
        const retryBtn = this.add.text(width / 2, height * 0.68, '[ 🔄 RETRY MISSION ]', {
            fontFamily: 'Courier, monospace',
            fontSize: '24px',
            color: '#00ff66',
            fontStyle: 'bold'
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        retryBtn.on('pointerover', () => retryBtn.setColor('#ffffff'));
        retryBtn.on('pointerout', () => retryBtn.setColor('#00ff66'));
        retryBtn.on('pointerdown', () => {
            SoundManager.getInstance().playButtonClick();
            this.scene.start('Game', { stage: this.stage });
        });

        // Main Menu Button
        const menuBtn = this.add.text(width / 2, height * 0.78, '[ 🏠 RETURN TO MENU ]', {
            fontFamily: 'Courier, monospace',
            fontSize: '20px',
            color: '#00f3ff',
            fontStyle: 'bold'
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        menuBtn.on('pointerover', () => menuBtn.setColor('#ffffff'));
        menuBtn.on('pointerout', () => menuBtn.setColor('#00f3ff'));
        menuBtn.on('pointerdown', () => {
            SoundManager.getInstance().playButtonClick();
            this.scene.start('MainMenu');
        });
    }
}
