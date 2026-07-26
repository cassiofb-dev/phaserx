export type DifficultyLevel = 'easy' | 'medium' | 'hard' | 'hardcore';

export interface DifficultyConfig {
    name: string;
    lives: number;
    speedInterval: number; // in seconds
    survivalTime: number; // in seconds
    label: string;
    description: string;
}

export const DIFFICULTIES: Record<DifficultyLevel, DifficultyConfig> = {
    easy: {
        name: 'Easy',
        lives: 3,
        speedInterval: 30,
        survivalTime: 60,
        label: 'EASY',
        description: '3 Lives | Speed increases every 30s | Survive 1 minute'
    },
    medium: {
        name: 'Medium',
        lives: 3,
        speedInterval: 30,
        survivalTime: 120,
        label: 'MEDIUM',
        description: '3 Lives | Speed increases every 30s | Survive 2 minutes'
    },
    hard: {
        name: 'Hard',
        lives: 3,
        speedInterval: 15,
        survivalTime: 120,
        label: 'HARD',
        description: '3 Lives | Speed increases every 15s | Survive 2 minutes'
    },
    hardcore: {
        name: 'Hardcore',
        lives: 1,
        speedInterval: 15,
        survivalTime: 180,
        label: 'HARDCORE',
        description: '1 Life | Speed increases every 15s | Survive 3 minutes'
    }
};

export interface StageInfo {
    id: number;
    title: string;
    subtitle: string;
    trackKey: string;
    trackFile: string;
    trackName: string;
    primaryColor: number;
    secondaryColor: number;
    accentColor: number;
    bgColor: number;
    primaryHex: string;
    secondaryHex: string;
    accentHex: string;
    bgHex: string;
}

export const STAGES: StageInfo[] = [
    {
        id: 1,
        title: 'STAGE 1: THE BOSS',
        subtitle: 'Cybernetic Sector',
        trackKey: 'bgm_stage1',
        trackFile: 'sounds/Multifaros - The Factory/01 Multifaros - The Boss.mp3',
        trackName: 'Multifaros - The Boss',
        primaryColor: 0x00f3ff, // Neon Cyan
        secondaryColor: 0xff007f, // Electric Magenta
        accentColor: 0x00ffff,
        bgColor: 0x040817,
        primaryHex: '#00f3ff',
        secondaryHex: '#ff007f',
        accentHex: '#00ffff',
        bgHex: '#040817'
    },
    {
        id: 2,
        title: 'STAGE 2: THE STAFF',
        subtitle: 'Emerald Network',
        trackKey: 'bgm_stage2',
        trackFile: 'sounds/Multifaros - The Factory/02 Multifaros - The Staff.mp3',
        trackName: 'Multifaros - The Staff',
        primaryColor: 0x00ff66, // Cyber Emerald
        secondaryColor: 0xffea00, // Solar Yellow
        accentColor: 0x33ff99,
        bgColor: 0x02140a,
        primaryHex: '#00ff66',
        secondaryHex: '#ffea00',
        accentHex: '#33ff99',
        bgHex: '#02140a'
    },
    {
        id: 3,
        title: 'STAGE 3: THE PRODUCT',
        subtitle: 'Synthwave Sunset',
        trackKey: 'bgm_stage3',
        trackFile: 'sounds/Multifaros - The Factory/03 Multifaros - The Product.mp3',
        trackName: 'Multifaros - The Product',
        primaryColor: 0xff5500, // Neon Orange
        secondaryColor: 0xff00ff, // Hot Purple
        accentColor: 0xffaa00,
        bgColor: 0x120320,
        primaryHex: '#ff5500',
        secondaryHex: '#ff00ff',
        accentHex: '#ffaa00',
        bgHex: '#120320'
    },
    {
        id: 4,
        title: 'STAGE 4: THE COMPANY',
        subtitle: 'Plasma Trench',
        trackKey: 'bgm_stage4',
        trackFile: 'sounds/Multifaros - The Factory/04 Multifaros - The Company.mp3',
        trackName: 'Multifaros - The Company',
        primaryColor: 0x9900ff, // Deep Plasma Violet
        secondaryColor: 0xff0033, // Crimson Red
        accentColor: 0xcc33ff,
        bgColor: 0x060318,
        primaryHex: '#9900ff',
        secondaryHex: '#ff0033',
        accentHex: '#cc33ff',
        bgHex: '#060318'
    },
    {
        id: 5,
        title: 'STAGE 5: THE FACTORY',
        subtitle: 'Hyper Core Void',
        trackKey: 'bgm_stage5',
        trackFile: 'sounds/Multifaros - The Factory/05 Multifaros - The Factory.mp3',
        trackName: 'Multifaros - The Factory',
        primaryColor: 0xffaa00, // Solar Gold
        secondaryColor: 0xffffff, // Pure White
        accentColor: 0xffdd44,
        bgColor: 0x020208,
        primaryHex: '#ffaa00',
        secondaryHex: '#ffffff',
        accentHex: '#ffdd44',
        bgHex: '#020208'
    }
];

export class StorageManager {
    private static STORAGE_KEY = 'phaserx_save_v1';

    private static defaultData = {
        unlockedStages: [1], // Stage 1 unlocked by default
        currentStageId: 1,
        difficulty: 'easy' as DifficultyLevel,
        highScores: {} as Record<string, number>, // e.g. "stage1_easy": 120
        bgmVolume: 0.7,
        sfxVolume: 0.8
    };

    public static getData() {
        try {
            const raw = localStorage.getItem(this.STORAGE_KEY);
            if (raw) {
                return { ...this.defaultData, ...JSON.parse(raw) };
            }
        } catch (e) {
            console.warn('Could not load storage', e);
        }
        return { ...this.defaultData };
    }

    public static saveData(data: Partial<typeof StorageManager.defaultData>) {
        try {
            const current = this.getData();
            const updated = { ...current, ...data };
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updated));
        } catch (e) {
            console.warn('Could not save storage', e);
        }
    }

    public static isStageUnlocked(stageId: number): boolean {
        const data = this.getData();
        return data.unlockedStages.includes(stageId);
    }

    public static unlockNextStage(currentStageId: number) {
        const data = this.getData();
        const nextId = currentStageId + 1;
        if (nextId <= STAGES.length && !data.unlockedStages.includes(nextId)) {
            data.unlockedStages.push(nextId);
            this.saveData({ unlockedStages: data.unlockedStages });
        }
    }

    public static setDifficulty(difficulty: DifficultyLevel) {
        this.saveData({ difficulty });
    }

    public static setCurrentStage(stageId: number) {
        this.saveData({ currentStageId: stageId });
    }

    public static setVolumes(bgm: number, sfx: number) {
        this.saveData({ bgmVolume: bgm, sfxVolume: sfx });
    }

    public static saveHighScore(stageId: number, difficulty: DifficultyLevel, score: number) {
        const data = this.getData();
        const key = `stage${stageId}_${difficulty}`;
        const prev = data.highScores[key] || 0;
        if (score > prev) {
            data.highScores[key] = score;
            this.saveData({ highScores: data.highScores });
        }
    }

    public static getHighScore(stageId: number, difficulty: DifficultyLevel): number {
        const data = this.getData();
        const key = `stage${stageId}_${difficulty}`;
        return data.highScores[key] || 0;
    }
}
