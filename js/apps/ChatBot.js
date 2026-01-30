/**
 * ChatBot.js - AI Assistant Application
 * 
 * Simulates a conversation with an AI assistant that knows about the user.
 * Uses pattern matching to provide relevant responses.
 */

class ChatBot {
    constructor() {
        this.windowId = null;
        this.history = [];

        // Knowledge Base
        this.knowledge = [
            {
                patterns: [/hi|hello|hey|greetings|start|helw|yooo/i],
                response: "Hello! I'm your AI Assistant. I can tell you about Syed Humaam Ahmed's skills, projects, and background. What would you like to know?"
            },
            {
                patterns: [/who are you|intro|introduction|about yourself|introduce|tell me about yourself/i],
                response: "I'm a software engineering student with a strong focus on frontend and backend development. I enjoy building interactive, creative web experiences and turning ideas into real products."
            },
            {
                patterns: [/status|current|doing now|study|education/i],
                response: "I am currently a student at Aptech in my third semester (and also in my 2nd year of college), actively learning and building projects to grow as a software engineer."
            },
            {
                patterns: [/location|where are you|based/i],
                response: "I am based in Pakistan."
            },
            {
                patterns: [/interest|hobby|hobbies|free time/i],
                response: "Outside of coding, I enjoy gaming, exploring new tech, learning about physics and mathematics, and thinking deeply about how complex systems work."
            },
            {
                patterns: [/goal|aim|career|future/i],
                response: "My goal is to become a skilled software engineer, master full-stack web development, strengthen my problem-solving skills, and work on impactful real-world projects."
            },
            {
                patterns: [/why software|why coding|passion|software|coding/i],
                response: "I pursued software engineering because I love creating things from scratch, solving logical problems, and building robust systems that people can actually use."
            },
            {
                patterns: [/tech|skill|language|stack|framework|tool/i],
                response: "I enjoy working with a variety of technologies including:\n\n• **Frontend:** HTML, CSS, JavaScript, Bootstrap, jQuery\n• **Backend:** PHP, Laravel, MySQL\n• **Data:** XML, JSON\n• **Tools:** Git, GitHub, MS Office, SEO\n• **CMS:** Content Management Systems"
            },
            {
                patterns: [/project|work|portfolio/i],
                response: "I've worked on several exciting projects:\n\n• **Merciado Amusement Park:** A complete management system and website.\n• **SkillSwap.AI:** An AI-powered platform for skill exchange.\n• **Travel the World:** A tourism and travel booking website.\n• **Pizza Website:** A restaurant website with ordering functionality.\n\nYou can explore the code on my [GitHub](https://github.com/Humaam-04-06)."
            },
            {
                patterns: [/availability|job|hire|work with you/i],
                response: "I am open to learning opportunities and growth-focused roles, including internships, freelance work, and part-time positions. Feel free to reach out!"
            },
            {
                patterns: [/contact|email|reach|github/i],
                response: "You can reach me via:\n• **Email:** humaamahmed40@gmail.com\n• **GitHub:** [github.com/Humaam-04-06](https://github.com/Humaam-04-06)"
            }
        ];

        this.fallbackResponse = "I'm not sure I understand. You can ask me about my skills, projects, education, or how to contact me.";
    }

    launch() {
        if (this.windowId && WindowManager.isWindowActive(this.windowId)) {
            WindowManager.bringToFront(this.windowId);
            return;
        }

        this.windowId = WindowManager.createWindow({
            appId: 'chatbot',
            title: 'AI Assistant',
            icon: '🤖',
            width: 400,
            height: 600,
            content: this.createContent(),
            onClose: () => {
                this.windowId = null;
            }
        });

        this.attachEventListeners();

        // Initial greeting
        setTimeout(() => {
            this.addMessage("bot", "Hi! I'm Humaam's virtual assistant. Ask me anything about his work, skills, or background!");
        }, 500);
    }

    createContent() {
        return `
            <div class="chatbot-container" style="display: flex; flex-direction: column; height: 100%; bg-color: var(--window-bg);">
                <div class="chat-messages" id="chat-messages" style="
                    flex: 1; 
                    overflow-y: auto; 
                    padding: 15px; 
                    background: var(--window-bg);
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                ">
                    <!-- Messages will appear here -->
                </div>
                
                <div class="chat-input-area" style="
                    padding: 15px; 
                    background: var(--window-bg-secondary); 
                    border-top: 1px solid var(--border-color);
                    display: flex;
                    gap: 10px;
                ">
                    <input type="text" id="chat-input" placeholder="Type a message..." style="
                        flex: 1;
                        padding: 10px;
                        border-radius: 20px;
                        border: 1px solid var(--border-color);
                        outline: none;
                    ">
                    <button id="chat-send" style="
                        background: var(--color-primary);
                        color: Black;
                        border: none;
                        border-radius: 50%;
                        width: 40px;
                        height: 40px;
                        cursor: pointer;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                    ">➤</button>
                </div>
            </div>
        `;
    }

    attachEventListeners() {
        const windowElement = document.getElementById(this.windowId);
        if (!windowElement) return;

        const input = windowElement.querySelector('#chat-input');
        const sendBtn = windowElement.querySelector('#chat-send');

        const sendMessage = () => {
            const text = input.value.trim();
            if (text) {
                this.addMessage('user', text);
                this.processMessage(text);
                input.value = '';
            }
        };

        sendBtn.addEventListener('click', sendMessage);
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') sendMessage();
        });
    }

    addMessage(sender, text) {
        const messagesContainer = document.getElementById('chat-messages');
        if (!messagesContainer) return;

        const messageEl = document.createElement('div');
        messageEl.style.cssText = `
            max-width: 80%;
            padding: 10px 15px;
            border-radius: 15px;
            margin-bottom: 5px;
            line-height: 1.4;
            font-size: 14px;
            word-wrap: break-word;
            ${sender === 'user' ?
                'align-self: flex-end; background: var(--color-primary); color: black; border-bottom-right-radius: 5px;' :
                'align-self: flex-start; background: var(--window-bg-secondary); color: var(--text-color); border: 1px solid var(--border-color); border-bottom-left-radius: 5px;'}
        `;

        // Format markdown-like bold text
        const formattedText = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>');

        // Linkify URLs
        const linkedText = formattedText.replace(
            /\[(.*?)\]\((.*?)\)/g,
            '<a href="$2" target="_blank" style="color: inherit; text-decoration: underline;">$1</a>'
        );

        messageEl.innerHTML = linkedText;
        messagesContainer.appendChild(messageEl);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    processMessage(text) {
        // Simple delay to simulate thinking
        setTimeout(() => {
            const response = this.findResponse(text);
            this.addMessage('bot', response);
        }, 600);
    }

    findResponse(text) {
        for (const item of this.knowledge) {
            const isMatch = item.patterns.some(pattern => pattern.test(text));
            if (isMatch) {
                return item.response;
            }
        }
        return this.fallbackResponse;
    }
}

// Export instance
const ChatBotApp = new ChatBot();
