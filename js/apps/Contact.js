/**
 * Contact.js - Contact Application
 * 
 * Display contact information and social links
 */

class Contact {
    constructor() {
        this.windowId = null;
    }

    launch() {
        if (this.windowId && WindowManager.isWindowActive(this.windowId)) {
            WindowManager.bringToFront(this.windowId);
            return;
        }

        this.windowId = WindowManager.createWindow({
            appId: 'contact',
            title: 'Contact Me',
            icon: '📧',
            width: 500,
            height: 450,
            content: this.createContent(),
            onClose: () => {
                this.windowId = null;
            }
        });
    }

    createContent() {
        return `
            <div class="contact-container" style="padding: 20px; text-align: center;">
                <div class="contact-header" style="margin-bottom: 20px;">
                    <div style="font-size: 48px; margin-bottom: 10px;">📧</div>
                    <h2>Get In Touch</h2>
                    <p>Feel free to reach out for collaborations or opportunities!</p>
                </div>

                <div class="contact-links" style="display: flex; flex-direction: column; gap: 15px;">
                    <a href="mailto:humaamahmed40@gmail.com" class="contact-btn" style="
                        display: flex; 
                        align-items: center; 
                        justify-content: center; 
                        gap: 10px;
                        padding: 12px;
                        background: var(--window-bg-secondary);
                        border: 1px solid var(--border-color);
                        color: var(--text-color);
                        text-decoration: none;
                        border-radius: 6px;
                    ">
                        <span>📧</span>
                        <span>humaamahmed40@gmail.com</span>
                    </a>

                    <a href="https://github.com/Humaam-04-06" target="_blank" class="contact-btn" style="
                        display: flex; 
                        align-items: center; 
                        justify-content: center; 
                        gap: 10px;
                        padding: 12px;
                        background: var(--window-bg-secondary);
                        border: 1px solid var(--border-color);
                        color: var(--text-color);
                        text-decoration: none;
                        border-radius: 6px;
                    ">
                        <span>💻</span>
                        <span>GitHub Profile</span>
                    </a>

                    <a href="#" class="contact-btn" style="
                        display: flex; 
                        align-items: center; 
                        justify-content: center; 
                        gap: 10px;
                        padding: 12px;
                        background: var(--window-bg-secondary);
                        border: 1px solid var(--border-color);
                        color: var(--text-color);
                        text-decoration: none;
                        border-radius: 6px;
                        opacity: 0.7;
                    ">
                        <span>💼</span>
                        <span>LinkedIn (Coming Soon)</span>
                    </a>
                </div>
            </div>
        `;
    }
}

// Export instance
const ContactApp = new Contact();
