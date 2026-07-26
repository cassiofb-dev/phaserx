import { Scene } from 'phaser';
import { STAGES } from '../engine/StorageManager';
import { SoundManager } from '../engine/SoundManager';

export class Preloader extends Scene {
    constructor() {
        super('Preloader');
    }

    init() {
        const width = this.scale.width;
        const height = this.scale.height;

        // Background
        this.add.rectangle(width / 2, height / 2, width, height, 0x040817);

        // Logo image
        if (this.textures.exists('logo')) {
            const logo = this.add.image(width / 2, height / 2 - 80, 'logo');
            logo.setScale(0.8);
        }

        // Loading title
        const titleText = this.add.text(width / 2, height / 2 + 20, 'INITIALIZING PHASERX PROTOCOL...', {
            fontFamily: 'Courier, monospace',
            fontSize: '18px',
            color: '#00f3ff',
            fontStyle: 'bold'
        }).setOrigin(0.5);

        // Progress bar background outline
        const barWidth = Math.min(460, width - 80);
        const barHeight = 24;
        const barX = (width - barWidth) / 2;
        const barY = height / 2 + 70;

        const outline = this.add.graphics();
        outline.lineStyle(2, 0x00f3ff, 1);
        outline.strokeRect(barX, barY, barWidth, barHeight);

        // Progress bar fill
        const fillBar = this.add.rectangle(barX + 2, barY + 2, 0, barHeight - 4, 0x00f3ff).setOrigin(0, 0);

        // Update progress bar
        this.load.on('progress', (progress: number) => {
            fillBar.width = (barWidth - 4) * progress;
            titleText.setText(`LOADING VECTOR ASSETS: ${Math.floor(progress * 100)}%`);
        });
    }

    preload() {
        // Preload Stage soundtracks using clear relative asset paths
        STAGES.forEach(stage => {
            this.load.audio(stage.trackKey, 'assets/' + stage.trackFile);
        });

        // Preload Boom acceleration SFX from fx folder
        this.load.audio('boom_sfx', 'assets/fx/freesound_community-boom-36120.mp3');
    }

    create() {
        SoundManager.getInstance().init(this);
        this.scene.start('MainMenu');
    }
}
