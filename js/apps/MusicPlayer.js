/**
 * MusicPlayer.js - Theme-Aware Music Player Application
 * 
 * Features:
 * - Play/pause/stop controls
 * - Volume control
 * - Playlist support
 * - Audio visualizer
 * - Theme-aware UI
 * 
 * Usage:
 *   AppRegistry.register(MusicPlayer);
 */

const MusicPlayer = {
    id: 'musicplayer',
    name: 'Music Player',
    icon: '🎵',
    category: 'media',

    // Audio state
    currentTrack: null,
    isPlaying: false,
    playlist: [],
    currentTrackIndex: 0,
    audioElement: null,
    visualizerContext: null,
    audioContext: null,
    analyser: null,
    animationId: null,

    // Sample playlist (embedded audio or URLs)
    defaultPlaylist: [
        {
            title: 'Chill Vibes',
            artist: 'Demo Artist',
            duration: '3:45',
            // Using a placeholder - in production, you'd use actual audio files
            url: null // Will use Web Audio API to generate tones
        },
        {
            title: 'Upbeat Melody',
            artist: 'Demo Artist',
            duration: '4:12',
            url: null
        },
        {
            title: 'Relaxing Sounds',
            artist: 'Demo Artist',
            duration: '5:30',
            url: null
        }
    ],

    /**
     * Open the Music Player
     */
    open() {
        const content = this.createUI();

        const windowId = WindowManager.createWindow({
            appId: this.id,
            title: this.name,
            icon: this.icon,
            content: content,
            width: 500,
            height: 600,
            resizable: true,
            onClose: () => {
                this.cleanup();
            }
        });

        // Initialize after window is created
        setTimeout(() => {
            this.init(windowId);
        }, 100);

        return windowId;
    },

    /**
     * Create the UI
     */
    createUI() {
        return `
            <div class="music-player-container">
                <!-- Album Art / Visualizer -->
                <div class="player-display">
                    <canvas id="music-visualizer" width="400" height="200"></canvas>
                    <div class="now-playing" id="now-playing">
                        <div class="track-info">
                            <h3 id="track-title">No track selected</h3>
                            <p id="track-artist">Select a track from playlist</p>
                        </div>
                    </div>
                </div>

                <!-- Progress Bar -->
                <div class="player-progress">
                    <span class="time-current" id="time-current">0:00</span>
                    <input type="range" class="progress-bar" id="progress-bar" min="0" max="100" value="0">
                    <span class="time-total" id="time-total">0:00</span>
                </div>

                <!-- Controls -->
                <div class="player-controls">
                    <button class="btn-player-control" id="btn-previous" title="Previous">⏮️</button>
                    <button class="btn-player-control btn-play-pause" id="btn-play-pause" title="Play">▶️</button>
                    <button class="btn-player-control" id="btn-next" title="Next">⏭️</button>
                    <button class="btn-player-control" id="btn-stop" title="Stop">⏹️</button>
                </div>

                <!-- Volume Control -->
                <div class="player-volume">
                    <span class="volume-icon">🔊</span>
                    <input type="range" class="volume-slider" id="volume-slider" min="0" max="100" value="50">
                    <span class="volume-value" id="volume-value">50%</span>
                </div>

                <!-- Playlist -->
                <div class="player-playlist">
                    <h4>Playlist</h4>
                    <div class="playlist-items" id="playlist-items">
                        <!-- Playlist items will be added here -->
                    </div>
                </div>
            </div>

            <style>
                .music-player-container {
                    height: 100%;
                    display: flex;
                    flex-direction: column;
                    padding: 15px;
                    background: var(--window-bg, #f0f0f0);
                }

                .player-display {
                    position: relative;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    border-radius: 8px;
                    padding: 20px;
                    margin-bottom: 15px;
                    min-height: 250px;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                }

                #music-visualizer {
                    width: 100%;
                    height: 150px;
                    border-radius: 4px;
                    background: rgba(0, 0, 0, 0.2);
                }

                .now-playing {
                    margin-top: 15px;
                    text-align: center;
                    color: white;
                }

                .track-info h3 {
                    margin: 0 0 5px 0;
                    font-size: 18px;
                    font-weight: 600;
                }

                .track-info p {
                    margin: 0;
                    font-size: 14px;
                    opacity: 0.9;
                }

                .player-progress {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    margin-bottom: 15px;
                }

                .time-current, .time-total {
                    font-size: 12px;
                    color: var(--text-color, #333);
                    min-width: 40px;
                }

                .progress-bar {
                    flex: 1;
                    height: 6px;
                    -webkit-appearance: none;
                    appearance: none;
                    background: #ddd;
                    border-radius: 3px;
                    outline: none;
                }

                .progress-bar::-webkit-slider-thumb {
                    -webkit-appearance: none;
                    appearance: none;
                    width: 14px;
                    height: 14px;
                    background: #667eea;
                    border-radius: 50%;
                    cursor: pointer;
                }

                .player-controls {
                    display: flex;
                    justify-content: center;
                    gap: 15px;
                    margin-bottom: 15px;
                }

                .btn-player-control {
                    background: var(--button-bg, #fff);
                    border: 1px solid var(--border-color, #ccc);
                    border-radius: 50%;
                    width: 50px;
                    height: 50px;
                    font-size: 20px;
                    cursor: pointer;
                    transition: all 0.2s;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .btn-player-control:hover {
                    transform: scale(1.1);
                    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
                }

                .btn-play-pause {
                    width: 60px;
                    height: 60px;
                    font-size: 24px;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    border: none;
                }

                .player-volume {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    margin-bottom: 15px;
                    padding: 10px;
                    background: var(--panel-bg, #fafafa);
                    border-radius: 6px;
                }

                .volume-icon {
                    font-size: 20px;
                }

                .volume-slider {
                    flex: 1;
                    height: 6px;
                    -webkit-appearance: none;
                    appearance: none;
                    background: #ddd;
                    border-radius: 3px;
                    outline: none;
                }

                .volume-slider::-webkit-slider-thumb {
                    -webkit-appearance: none;
                    appearance: none;
                    width: 14px;
                    height: 14px;
                    background: #667eea;
                    border-radius: 50%;
                    cursor: pointer;
                }

                .volume-value {
                    font-size: 12px;
                    color: var(--text-color, #333);
                    min-width: 40px;
                    text-align: right;
                }

                .player-playlist {
                    flex: 1;
                    overflow: hidden;
                    display: flex;
                    flex-direction: column;
                }

                .player-playlist h4 {
                    margin: 0 0 10px 0;
                    font-size: 14px;
                    font-weight: 600;
                    color: var(--text-color, #333);
                }

                .playlist-items {
                    flex: 1;
                    overflow-y: auto;
                    border: 1px solid var(--border-color, #ddd);
                    border-radius: 6px;
                    background: var(--panel-bg, #fff);
                }

                .playlist-item {
                    padding: 12px;
                    border-bottom: 1px solid var(--border-color, #eee);
                    cursor: pointer;
                    transition: background 0.2s;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }

                .playlist-item:hover {
                    background: var(--hover-bg, #f5f5f5);
                }

                .playlist-item.active {
                    background: linear-gradient(90deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
                    border-left: 3px solid #667eea;
                }

                .playlist-item-info {
                    flex: 1;
                }

                .playlist-item-title {
                    font-weight: 500;
                    margin-bottom: 2px;
                    font-size: 13px;
                }

                .playlist-item-artist {
                    font-size: 11px;
                    color: var(--text-secondary, #666);
                }

                .playlist-item-duration {
                    font-size: 12px;
                    color: var(--text-secondary, #999);
                }
            </style>
        `;
    },

    /**
     * Initialize the player
     */
    init(windowId) {
        this.windowId = windowId;
        this.playlist = [...this.defaultPlaylist];
        this.currentTrackIndex = 0;

        // Get elements
        this.elements = {
            playPauseBtn: document.getElementById('btn-play-pause'),
            previousBtn: document.getElementById('btn-previous'),
            nextBtn: document.getElementById('btn-next'),
            stopBtn: document.getElementById('btn-stop'),
            progressBar: document.getElementById('progress-bar'),
            volumeSlider: document.getElementById('volume-slider'),
            volumeValue: document.getElementById('volume-value'),
            timeCurrent: document.getElementById('time-current'),
            timeTotal: document.getElementById('time-total'),
            trackTitle: document.getElementById('track-title'),
            trackArtist: document.getElementById('track-artist'),
            playlistItems: document.getElementById('playlist-items'),
            visualizer: document.getElementById('music-visualizer')
        };

        // Setup visualizer
        this.setupVisualizer();

        // Render playlist
        this.renderPlaylist();

        // Attach event listeners
        this.attachEvents();

        console.log('[MusicPlayer] Initialized');
    },

    /**
     * Setup audio visualizer
     */
    setupVisualizer() {
        const canvas = this.elements.visualizer;
        if (!canvas) return;

        this.visualizerContext = canvas.getContext('2d');

        // Draw initial state
        this.drawVisualizer([]);
    },

    /**
     * Draw visualizer
     */
    drawVisualizer(dataArray) {
        const canvas = this.elements.visualizer;
        const ctx = this.visualizerContext;
        if (!ctx || !canvas) return;

        const width = canvas.width;
        const height = canvas.height;

        // Clear canvas
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.fillRect(0, 0, width, height);

        if (!this.isPlaying || !dataArray || dataArray.length === 0) {
            // Draw idle state
            ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
            for (let i = 0; i < 32; i++) {
                const barHeight = 20;
                const x = (width / 32) * i;
                const y = height / 2 - barHeight / 2;
                ctx.fillRect(x, y, width / 32 - 2, barHeight);
            }
            return;
        }

        // Draw bars
        const barCount = 64;
        const barWidth = width / barCount;

        for (let i = 0; i < barCount; i++) {
            const value = dataArray[i] || 0;
            const barHeight = (value / 255) * height * 0.8;
            const x = barWidth * i;
            const y = height - barHeight;

            // Gradient color
            const gradient = ctx.createLinearGradient(0, y, 0, height);
            gradient.addColorStop(0, '#667eea');
            gradient.addColorStop(1, '#764ba2');

            ctx.fillStyle = gradient;
            ctx.fillRect(x, y, barWidth - 2, barHeight);
        }
    },

    /**
     * Render playlist
     */
    renderPlaylist() {
        const container = this.elements.playlistItems;
        if (!container) return;

        container.innerHTML = '';

        this.playlist.forEach((track, index) => {
            const item = document.createElement('div');
            item.className = 'playlist-item';
            if (index === this.currentTrackIndex) {
                item.classList.add('active');
            }

            item.innerHTML = `
                <div class="playlist-item-info">
                    <div class="playlist-item-title">${track.title}</div>
                    <div class="playlist-item-artist">${track.artist}</div>
                </div>
                <div class="playlist-item-duration">${track.duration}</div>
            `;

            item.addEventListener('click', () => {
                this.playTrack(index);
            });

            container.appendChild(item);
        });
    },

    /**
     * Attach event listeners
     */
    attachEvents() {
        // Play/Pause
        this.elements.playPauseBtn.addEventListener('click', () => {
            this.togglePlayPause();
        });

        // Previous
        this.elements.previousBtn.addEventListener('click', () => {
            this.previousTrack();
        });

        // Next
        this.elements.nextBtn.addEventListener('click', () => {
            this.nextTrack();
        });

        // Stop
        this.elements.stopBtn.addEventListener('click', () => {
            this.stop();
        });

        // Volume
        this.elements.volumeSlider.addEventListener('input', (e) => {
            const volume = e.target.value;
            this.setVolume(volume);
        });

        // Progress (seeking disabled for demo)
        this.elements.progressBar.addEventListener('input', (e) => {
            // In a real implementation, this would seek the audio
        });
    },

    /**
     * Play track by index
     */
    playTrack(index) {
        if (index < 0 || index >= this.playlist.length) return;

        this.currentTrackIndex = index;
        this.currentTrack = this.playlist[index];

        // Update UI
        this.elements.trackTitle.textContent = this.currentTrack.title;
        this.elements.trackArtist.textContent = this.currentTrack.artist;
        this.elements.timeTotal.textContent = this.currentTrack.duration;

        // Update playlist UI
        this.renderPlaylist();

        // Start playing
        this.play();

        console.log('[MusicPlayer] Playing:', this.currentTrack.title);
    },

    /**
     * Toggle play/pause
     */
    togglePlayPause() {
        if (this.isPlaying) {
            this.pause();
        } else {
            if (!this.currentTrack) {
                this.playTrack(0);
            } else {
                this.play();
            }
        }
    },

    /**
     * Play
     */
    play() {
        this.isPlaying = true;
        this.elements.playPauseBtn.textContent = '⏸️';
        this.elements.playPauseBtn.title = 'Pause';

        // Start visualizer animation
        this.startVisualizerAnimation();

        // Play sound
        if (typeof SoundManager !== 'undefined') {
            SoundManager.play('success');
        }
    },

    /**
     * Pause
     */
    pause() {
        this.isPlaying = false;
        this.elements.playPauseBtn.textContent = '▶️';
        this.elements.playPauseBtn.title = 'Play';

        // Stop visualizer animation
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    },

    /**
     * Stop
     */
    stop() {
        this.pause();
        this.elements.timeCurrent.textContent = '0:00';
        this.elements.progressBar.value = 0;

        if (typeof SoundManager !== 'undefined') {
            SoundManager.play('click');
        }
    },

    /**
     * Previous track
     */
    previousTrack() {
        const newIndex = this.currentTrackIndex - 1;
        if (newIndex >= 0) {
            this.playTrack(newIndex);
        }

        if (typeof SoundManager !== 'undefined') {
            SoundManager.play('click');
        }
    },

    /**
     * Next track
     */
    nextTrack() {
        const newIndex = this.currentTrackIndex + 1;
        if (newIndex < this.playlist.length) {
            this.playTrack(newIndex);
        }

        if (typeof SoundManager !== 'undefined') {
            SoundManager.play('click');
        }
    },

    /**
     * Set volume
     */
    setVolume(volume) {
        this.elements.volumeValue.textContent = `${volume}%`;
        // In a real implementation, this would set the audio element volume
    },

    /**
     * Start visualizer animation
     */
    startVisualizerAnimation() {
        const animate = () => {
            if (!this.isPlaying) return;

            // Generate random data for demo
            const dataArray = new Uint8Array(64);
            for (let i = 0; i < 64; i++) {
                dataArray[i] = Math.random() * 255;
            }

            this.drawVisualizer(dataArray);

            // Update progress (demo)
            const currentProgress = parseInt(this.elements.progressBar.value);
            if (currentProgress < 100) {
                this.elements.progressBar.value = currentProgress + 0.5;
                const seconds = Math.floor((currentProgress / 100) * 225); // 3:45 = 225 seconds
                const mins = Math.floor(seconds / 60);
                const secs = seconds % 60;
                this.elements.timeCurrent.textContent = `${mins}:${secs.toString().padStart(2, '0')}`;
            } else {
                // Track ended, play next
                this.nextTrack();
            }

            this.animationId = requestAnimationFrame(animate);
        };

        animate();
    },

    /**
     * Cleanup
     */
    cleanup() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        this.isPlaying = false;
        console.log('[MusicPlayer] Cleaned up');
    }
};

// Register the app
if (typeof AppRegistry !== 'undefined') {
    AppRegistry.register(MusicPlayer);
}
