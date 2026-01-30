/**
 * ResumeViewer.js - Resume/Portfolio Viewer
 * 
 * Display resume and portfolio information
 * 
 * Usage:
 *   ResumeViewer.launch();
 */

const ResumeViewer = {
    windowId: null,

    /**
     * Launch Resume Viewer
     */
    launch() {
        // Create window
        this.windowId = WindowManager.createWindow({
            title: 'My Resume',
            icon: '📄',
            width: 800,
            height: 700,
            content: this.createContent(),
            onClose: () => {
                this.onClose();
            }
        });
    },

    /**
     * Create resume content
     * @returns {string} - HTML content
     */
    createContent() {
        return `
            <div class="resume-container">
                <div class="resume-header">
                    <div class="resume-avatar">👤</div>
                    <div class="resume-info">
                        <h1 class="resume-name">Syed Humaam Ahmed</h1>
                        <p class="resume-title">Full Stack Developer</p>
                        <div class="resume-contact">
                            <span>📧 humaamahmed40@gmail.com</span>
                            <span>📍 Pakistan</span>
                            <span>🌐 <a href="https://github.com/Humaam-04-06" target="_blank">github.com/Humaam-04-06</a></span>
                        </div>
                    </div>
                </div>

                <div class="resume-content">
                    <section class="resume-section">
                        <h2 class="section-title">👨‍💻 About Me</h2>
                        <p class="section-text">
                            Passionate Full Stack Developer with experience in building interactive web applications. 
                            Skilled in PHP, Laravel, JavaScript, and modern web technologies. I love creating 
                            engaging user experiences and solving complex problems.
                        </p>
                    </section>

                    <section class="resume-section">
                        <h2 class="section-title">🛠️ Skills</h2>
                        
                        <div class="skills-grid">
                            <div class="skill-category">
                                <h4>Frontend</h4>
                                <div class="skill-tags">
                                    <span class="skill-tag">HTML</span>
                                    <span class="skill-tag">CSS</span>
                                    <span class="skill-tag">JavaScript</span>
                                    <span class="skill-tag">Bootstrap</span>
                                    <span class="skill-tag">jQuery</span>
                                    <span class="skill-tag">XML/JSON</span>
                                </div>
                            </div>

                            <div class="skill-category">
                                <h4>Backend & Database</h4>
                                <div class="skill-tags">
                                    <span class="skill-tag">PHP</span>
                                    <span class="skill-tag">Laravel</span>
                                    <span class="skill-tag">MySQL</span>
                                    <span class="skill-tag">CMS</span>
                                    <span class="skill-tag">Apache</span>
                                </div>
                            </div>

                            <div class="skill-category">
                                <h4>Tools & Others</h4>
                                <div class="skill-tags">
                                    <span class="skill-tag">Git</span>
                                    <span class="skill-tag">GitHub</span>
                                    <span class="skill-tag">MS Office</span>
                                    <span class="skill-tag">SEO</span>
                                    <span class="skill-tag">VS Code</span>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section class="resume-section">
                        <h2 class="section-title">🚀 Projects</h2>
                        
                        <div class="project-item">
                            <h3>Merciado Amusement Park</h3>
                            <p class="project-description">
                                A complete amusement park management system and website.
                            </p>
                            <div class="project-tech">
                                <span class="tech-tag">Web Development</span>
                                <span class="tech-tag">Management System</span>
                            </div>
                        </div>

                        <div class="project-item">
                            <h3>SkillSwap.AI</h3>
                            <p class="project-description">
                                An AI-powered platform for skill exchange and learning.
                            </p>
                            <div class="project-tech">
                                <span class="tech-tag">AI Integration</span>
                                <span class="tech-tag">Web App</span>
                            </div>
                        </div>

                        <div class="project-item">
                            <h3>Travel the World</h3>
                            <p class="project-description">
                                A tourism and travel booking website.
                            </p>
                            <div class="project-tech">
                                <span class="tech-tag">Tourism</span>
                                <span class="tech-tag">Booking System</span>
                            </div>
                        </div>

                         <div class="project-item">
                            <h3>Pizza Website</h3>
                            <p class="project-description">
                                A restaurant website with ordering functionality.
                            </p>
                            <div class="project-tech">
                                <span class="tech-tag">E-commerce</span>
                                <span class="tech-tag">Food</span>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        `;
    },

    /**
     * Handle window close
     */
    onClose() {
        this.windowId = null;
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ResumeViewer;
}
