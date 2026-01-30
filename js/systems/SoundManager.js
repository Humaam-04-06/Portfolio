/**
 * SoundManager.js - Audio System for KairoOS
 * 
 * Manages all sound effects and audio playback
 * Theme-aware sounds with volume control
 * 
 * Usage:
 *   SoundManager.play('startup');
 *   SoundManager.setVolume(0.5);
 */

const SoundManager = {
    // Sound state
    enabled: true,
    volume: 0.5,
    currentTheme: 'xp',

    // Audio context for Web Audio API
    audioContext: null,
    sounds: {},

    // Sound definitions (using data URIs for embedded sounds)
    soundLibrary: {
        // UI Sounds (short beeps and clicks)
        click: {
            frequency: 800,
            duration: 0.05,
            type: 'sine'
        },
        hover: {
            frequency: 600,
            duration: 0.03,
            type: 'sine'
        },
        windowOpen: {
            frequency: 440,
            duration: 0.1,
            type: 'triangle'
        },
        windowClose: {
            frequency: 330,
            duration: 0.1,
            type: 'triangle'
        },
        minimize: {
            frequency: 523,
            duration: 0.08,
            type: 'sine'
        },
        maximize: {
            frequency: 659,
            duration: 0.08,
            type: 'sine'
        },
        error: {
            frequency: 200,
            duration: 0.2,
            type: 'sawtooth'
        },
        success: {
            frequency: 880,
            duration: 0.15,
            type: 'sine'
        },
        achievement: {
            frequencies: [523, 659, 784, 1047], // C, E, G, C (major chord arpeggio)
            duration: 0.15,
            type: 'sine'
        },
        notification: {
            frequency: 1000,
            duration: 0.1,
            type: 'square'
        }
    },

    // Theme-specific startup sounds
    startupSounds: {
        xp: {
            frequencies: [392, 523, 659, 784], // G, C, E, G
            durations: [0.3, 0.3, 0.3, 0.5],
            type: 'sine'
        },
        win7: {
            frequencies: [440, 554, 659, 880], // A, C#, E, A
            durations: [0.25, 0.25, 0.25, 0.6],
            type: 'triangle'
        },
        win10: {
            frequencies: [523, 659, 784], // C, E, G
            durations: [0.2, 0.2, 0.4],
            type: 'sine'
        },
        win11: {
            frequencies: [587, 740, 880, 1047], // D, F#, A, C
            durations: [0.2, 0.2, 0.2, 0.5],
            type: 'sine'
        }
    },

    // Shutdown sounds
    shutdownSounds: {
        xp: {
            frequencies: [784, 659, 523, 392], // G, E, C, G (reverse of startup)
            durations: [0.3, 0.3, 0.3, 0.5],
            type: 'sine'
        },
        win7: {
            frequencies: [880, 659, 554, 440],
            durations: [0.25, 0.25, 0.25, 0.6],
            type: 'triangle'
        },
        win10: {
            frequencies: [784, 659, 523],
            durations: [0.2, 0.2, 0.4],
            type: 'sine'
        },
        win11: {
            frequencies: [1047, 880, 740, 587],
            durations: [0.2, 0.2, 0.2, 0.5],
            type: 'sine'
        }
    },

    /**
     * Initialize the sound system
     */
    init() {
        console.log('[SoundManager] Initializing...');

        // Create audio context
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.audioContext = new AudioContext();
        } catch (e) {
            console.error('[SoundManager] Web Audio API not supported', e);
            this.enabled = false;
            return;
        }

        // Load settings from localStorage
        const savedEnabled = localStorage.getItem('soundEnabled');
        const savedVolume = localStorage.getItem('soundVolume');

        if (savedEnabled !== null) {
            this.enabled = savedEnabled === 'true';
        }

        if (savedVolume !== null) {
            this.volume = parseFloat(savedVolume);
        }

        // Listen for theme changes
        EventBus.subscribe('theme.changed', (data) => {
            this.currentTheme = data.theme;
        });

        console.log('[SoundManager] Initialized', {
            enabled: this.enabled,
            volume: this.volume
        });
    },

    /**
     * Play a sound effect
     * @param {string} soundName - Name of the sound to play
     * @param {number} volumeOverride - Optional volume override (0-1)
     */
    play(soundName, volumeOverride = null) {
        if (!this.enabled || !this.audioContext) {
            // Check if audio context needs resuming (browser policy)
            if (this.audioContext && this.audioContext.state === 'suspended') {
                this.audioContext.resume();
            } else if (!this.audioContext) {
                return;
            }
        }

        const volume = volumeOverride !== null ? volumeOverride : this.volume;

        // Handle special sounds
        if (soundName === 'startup') {
            this.playStartup();
            return;
        }

        if (soundName === 'shutdown') {
            this.playShutdown();
            return;
        }

        // Play regular sound
        const soundDef = this.soundLibrary[soundName];
        if (!soundDef) {
            console.warn('[SoundManager] Sound not found:', soundName);
            return;
        }

        // Handle achievement sound (arpeggio)
        if (soundName === 'achievement') {
            this.playArpeggio(soundDef.frequencies, soundDef.duration, soundDef.type, volume);
            return;
        }

        // Play simple tone
        this.playTone(soundDef.frequency, soundDef.duration, soundDef.type, volume);
    },

    /**
     * Play a simple tone
     */
    playTone(frequency, duration, type = 'sine', volume = null) {
        if (!this.enabled || !this.audioContext) return;

        const vol = volume !== null ? volume : this.volume;
        const ctx = this.audioContext;
        const now = ctx.currentTime;

        // Create oscillator
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();

        oscillator.type = type;
        oscillator.frequency.setValueAtTime(frequency, now);

        // Envelope (ADSR)
        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(vol * 0.3, now + 0.01); // Attack
        gainNode.gain.linearRampToValueAtTime(vol * 0.2, now + duration * 0.8); // Sustain
        gainNode.gain.linearRampToValueAtTime(0, now + duration); // Release

        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);

        oscillator.start(now);
        oscillator.stop(now + duration);
    },

    /**
     * Play an arpeggio (sequence of notes)
     */
    playArpeggio(frequencies, noteDuration, type = 'sine', volume = null) {
        if (!this.enabled || !this.audioContext) return;

        frequencies.forEach((freq, index) => {
            setTimeout(() => {
                this.playTone(freq, noteDuration, type, volume);
            }, index * (noteDuration * 1000 * 0.8)); // Slight overlap
        });
    },

    /**
     * Play theme-specific startup sound
     */
    playStartup() {
        if (!this.enabled || !this.audioContext) return;

        const startupDef = this.startupSounds[this.currentTheme];
        if (!startupDef) return;

        let delay = 0;
        startupDef.frequencies.forEach((freq, index) => {
            const duration = startupDef.durations[index];
            setTimeout(() => {
                this.playTone(freq, duration, startupDef.type, this.volume);
            }, delay);
            delay += duration * 1000 * 0.9; // Slight overlap
        });
    },

    /**
     * Play theme-specific shutdown sound
     */
    playShutdown() {
        if (!this.enabled || !this.audioContext) return;

        const shutdownDef = this.shutdownSounds[this.currentTheme];
        if (!shutdownDef) return;

        let delay = 0;
        shutdownDef.frequencies.forEach((freq, index) => {
            const duration = shutdownDef.durations[index];
            setTimeout(() => {
                this.playTone(freq, duration, shutdownDef.type, this.volume);
            }, delay);
            delay += duration * 1000 * 0.9;
        });
    },

    /**
     * Set volume (0-1)
     */
    setVolume(vol) {
        this.volume = Math.max(0, Math.min(1, vol));
        localStorage.setItem('soundVolume', this.volume.toString());
        EventBus.publish('sound:volumeChanged', { volume: this.volume });
    },

    /**
     * Toggle sound on/off
     */
    toggle() {
        this.enabled = !this.enabled;
        localStorage.setItem('soundEnabled', this.enabled.toString());
        EventBus.publish('sound:toggled', { enabled: this.enabled });

        // Play confirmation sound
        if (this.enabled) {
            this.play('success');
        }

        return this.enabled;
    },

    /**
     * Enable sounds
     */
    enable() {
        if (!this.enabled) {
            this.toggle();
        }
    },

    /**
     * Disable sounds
     */
    disable() {
        if (this.enabled) {
            this.toggle();
        }
    },

    /**
     * Get current state
     */
    getState() {
        return {
            enabled: this.enabled,
            volume: this.volume,
            theme: this.currentTheme
        };
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SoundManager;
}
