import { Scene } from 'phaser';

export class Boot extends Scene {
    constructor() {
        super('Boot');
    }

    preload() {
        // Load logo for preloader
        this.load.setPath('assets');
        this.load.image('logo', 'images/logo.png');
        this.load.image('bg', 'images/bg.png');
    }

    create() {
        this.scene.start('Preloader');
    }
}
