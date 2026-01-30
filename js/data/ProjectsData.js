/**
 * ProjectsData.js - Inline Projects Data
 * 
 * This file contains the projects.json data inline to avoid CORS issues
 * when running from file:// protocol
 */

const ProjectsData = {
    "folders": [
        {
            "name": "My Projects",
            "icon": "📁",
            "files": [
                {
                    "name": "PressFlow News Website",
                    "type": "project",
                    "icon": "🌐",
                    "description": "Modern multi-page news website built with PHP, MySQL, and JavaScript. Features dynamic content loading, category management, and responsive design.",
                    "technologies": [
                        "PHP",
                        "MySQL",
                        "JavaScript",
                        "CSS"
                    ],
                    "link": "https://github.com/Humaam-04-06/pressflow",
                    "date": "2025-11"
                },
                {
                    "name": "PetCare Website",
                    "type": "project",
                    "icon": "🐾",
                    "description": "Elegant dark-themed pet care website with glassmorphism design and interactive Spline 3D models.",
                    "technologies": [
                        "HTML",
                        "CSS",
                        "JavaScript",
                        "Spline 3D"
                    ],
                    "link": "https://github.com/Humaam-04-06/petcare",
                    "date": "2025-11"
                },
                {
                    "name": "College Event Management",
                    "type": "project",
                    "icon": "🎓",
                    "description": "Comprehensive event management system for colleges with event calendar, booking system, and feedback features.",
                    "technologies": [
                        "HTML",
                        "CSS",
                        "JavaScript",
                        "JSON"
                    ],
                    "link": "https://github.com/Humaam-04-06/college-events",
                    "date": "2025-11"
                },
                {
                    "name": "KairoOS Portfolio",
                    "type": "project",
                    "icon": "💻",
                    "description": "Interactive browser-based operating system portfolio with evolving UI themes and mini-games.",
                    "technologies": [
                        "HTML",
                        "CSS",
                        "JavaScript",
                        "jQuery"
                    ],
                    "link": "https://github.com/Humaam-04-06/kairos",
                    "date": "2026-01"
                }
            ]
        },
        {
            "name": "My Portfolio",
            "icon": "🎨",
            "files": [
                {
                    "name": "Windows XP Portfolio",
                    "type": "portfolio",
                    "icon": "🖥️",
                    "description": "Classic Windows XP themed portfolio with skeuomorphic design, gradients, and nostalgic UI elements",
                    "theme": "xp",
                    "url": "https://humaam-04-06.github.io/WindowXP_Portfolio/"
                },
                {
                    "name": "Windows 7 Portfolio",
                    "type": "portfolio",
                    "icon": "💻",
                    "description": "Windows 7 inspired portfolio with Aero glass effects, transparency, and elegant design",
                    "theme": "win7",
                    "url": "https://humaam-04-06.github.io/Window_7_Portfolio/"
                },
                {
                    "name": "Windows 10 Portfolio",
                    "type": "portfolio",
                    "icon": "🖥️",
                    "description": "Modern flat design portfolio with clean typography, minimal animations, and professional layout",
                    "theme": "win10",
                    "url": "https://humaam-04-06.github.io/Window_10_Portfolio/"
                },
                {
                    "name": "Windows 11 Portfolio",
                    "type": "portfolio",
                    "icon": "💻",
                    "description": "Latest design with rounded corners, soft shadows, mica-style blur, and fluid animations",
                    "theme": "win11",
                    "url": "https://humaam-04-06.github.io/Wndow_11_Portfolio/"
                }
            ]
        },
        {
            "name": "Games",
            "icon": "🎮",
            "files": [
                {
                    "name": "Tic-Tac-Toe",
                    "type": "game",
                    "icon": "⭕",
                    "description": "Classic Tic-Tac-Toe game. Play against the computer and try to get three in a row!",
                    "appId": "tictactoe"
                },
                {
                    "name": "Snake",
                    "type": "game",
                    "icon": "🐍",
                    "description": "Classic Snake game. Eat food to grow longer, but don't hit the walls or yourself!",
                    "appId": "snake"
                },
                {
                    "name": "Memory Game",
                    "type": "game",
                    "icon": "🧠",
                    "description": "Test your memory! Match pairs of cards to win the game.",
                    "appId": "memory"
                },
                {
                    "name": "Minesweeper",
                    "type": "game",
                    "icon": "💣",
                    "description": "Classic mine-sweeping puzzle game. Flag all the mines without triggering any!",
                    "appId": "minesweeper"
                }
            ]
        },
        {
            "name": "Documents",
            "icon": "📄",
            "files": [
                {
                    "name": "Resume",
                    "type": "document",
                    "icon": "📋",
                    "description": "Professional resume and CV",
                    "content": "Your resume content here"
                },
                {
                    "name": "About Me",
                    "type": "readme",
                    "icon": "👤",
                    "description": "Learn more about me",
                    "content": "Welcome to my interactive portfolio! I'm a passionate developer who loves creating unique web experiences."
                }
            ]
        }
    ]
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ProjectsData;
}
