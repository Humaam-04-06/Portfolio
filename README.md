# 🎮 KairoOS - Interactive Portfolio

> A fully interactive, browser-based operating system portfolio that simulates a desktop OS experience with evolving UI themes inspired by Windows XP, 7, 10, and 11.

![KairoOS Banner](https://img.shields.io/badge/KairoOS-Interactive%20Portfolio-blue?style=for-the-badge)
![Version](https://img.shields.io/badge/version-1.0.0-green?style=for-the-badge)
![License](https://img.shields.io/badge/license-MIT-orange?style=for-the-badge)

## 🌟 Features

### 🖥️ **Operating System Experience**
- **Boot Sequence**: Authentic OS boot animation with theme-specific loading screens
- **4 Unique Themes**: Switch between Windows XP, 7, 10, and 11 aesthetics
- **Window Management**: Draggable, resizable windows with minimize, maximize, and close
- **Desktop Environment**: Interactive desktop with icons, taskbar, and start menu
- **Virtual File System**: Browse folders, open files, and manage your portfolio content

### 📱 **Built-in Applications (13 Apps)**
- **📝 Notepad**: Simple text editor
- **🔢 Calculator**: Functional calculator with theme-aware styling
- **🎨 Paint**: Drawing application with color picker and tools
- **📁 File Explorer**: Navigate through virtual file system
- **🌐 Browser**: In-app web browser for viewing portfolio pages
- **📄 Resume Viewer**: Display professional resume
- **💻 Terminal**: Fake terminal with custom commands
- **⚙️ Settings**: Customize OS theme and preferences
- **💣 Minesweeper**: Classic game with theme adaptation

### 🎮 **Mini-Games (4 Games)**
- **⭕ Tic-Tac-Toe**: Play against AI
- **🐍 Snake**: Classic snake game
- **🧠 Memory Game**: Card matching challenge
- **💣 Minesweeper**: Mine-sweeping puzzle

### 🎨 **Themed Portfolios**
Each OS theme has its own unique portfolio page:
- **Windows XP**: Classic & Nostalgic with skeuomorphic design
- **Windows 7**: Glass & Elegant with Aero effects
- **Windows 10**: Flat & Modern with clean typography
- **Windows 11**: Rounded & Fluid with mica-style blur

### 🏆 **Advanced Features**
- **Achievement System**: Unlock achievements by exploring the OS
- **Onboarding Tutorial**: First-time user guide
- **Debug Mode**: Developer tools and system stats
- **Event-Driven Architecture**: Modular and extensible codebase
- **State Management**: Persistent settings via localStorage
- **Theme Engine**: Dynamic theme switching with live updates

## 🚀 Quick Start

### **Option 1: Direct Usage**
1. Clone the repository:
   ```bash
   git clone https://github.com/Humaam-04-06/KAIRO_PORTFOLIO.git
   cd KAIRO_PORTFOLIO
   ```

2. Open `index.html` in your browser:
   ```bash
   # Windows
   start index.html
   
   # macOS
   open index.html
   
   # Linux
   xdg-open index.html
   ```

### **Option 2: Local Server (Recommended)**
For the best experience, run a local server:

```bash
# Using Python 3
python -m http.server 8000

# Using Node.js (http-server)
npx http-server -p 8000

# Using PHP
php -S localhost:8000
```

Then visit: `http://localhost:8000`

## 📁 Project Structure

```
KAIRO_PORTFOLIO/
├── index.html              # Main entry point
├── css/                    # Styling
│   ├── core.css           # Base styles
│   ├── components/        # Component styles
│   │   ├── window.css
│   │   ├── taskbar.css
│   │   ├── desktop.css
│   │   └── apps.css
│   └── themes/            # Theme-specific styles
│       ├── xp.css
│       ├── win7.css
│       ├── win10.css
│       └── win11.css
├── js/                     # JavaScript modules
│   ├── core/              # Core systems
│   │   ├── OSCore.js      # Main OS engine
│   │   ├── EventBus.js    # Event system
│   │   ├── StateManager.js
│   │   ├── FileSystem.js
│   │   └── ThemeEngine.js
│   ├── components/        # UI components
│   │   ├── WindowManager.js
│   │   ├── Desktop.js
│   │   └── Taskbar.js
│   ├── systems/           # Advanced features
│   │   ├── OnboardingManager.js
│   │   ├── AchievementManager.js
│   │   └── DebugManager.js
│   ├── apps/              # Applications
│   └── games/             # Games
├── portfolios/            # Themed portfolio pages
│   ├── xp/
│   ├── win7/
│   ├── win10/
│   └── win11/
├── data/                  # JSON data
│   ├── projects.json
│   └── portfolio-config.json
└── assets/                # Images and media
    └── images/
```

## 🎨 Customization

### **Adding Your Own Content**

1. **Update Projects**: Edit `data/projects.json` to add your projects
2. **Modify Portfolios**: Customize portfolio pages in `portfolios/*/index.html`
3. **Change Theme**: Edit theme files in `css/themes/`
4. **Add Apps**: Create new apps in `js/apps/` and register in `AppRegistry.js`

### **Creating a New App**

```javascript
// js/apps/MyApp.js
const MyApp = {
    id: 'myapp',
    name: 'My App',
    icon: '🚀',
    
    open() {
        const content = `
            <div class="myapp-container">
                <h1>Hello World!</h1>
            </div>
        `;
        
        WindowManager.createWindow({
            id: this.id,
            title: this.name,
            content: content,
            width: 600,
            height: 400
        });
    }
};

// Register the app
AppRegistry.register(MyApp);
```

## 🛠️ Technologies Used

- **HTML5**: Semantic markup
- **CSS3**: Advanced styling with theme support
- **JavaScript (ES6+)**: Modular architecture
- **jQuery**: DOM manipulation and UI interactions
- **jQuery UI**: Draggable and resizable windows
- **Bootstrap 5**: Responsive utilities
- **LocalStorage**: State persistence

## 🎯 Roadmap

- [ ] Sound system with theme-specific sounds
- [ ] Music player application
- [ ] Photo gallery application
- [ ] Enhanced file system (drag & drop, upload)
- [ ] Mobile responsiveness
- [ ] Screen recording feature
- [ ] Multi-desktop support
- [ ] Widget system

## 👨‍💻 Author

**Syed Humaam Ahmed**
- Email: humaamahmed40@gmail.com
- GitHub: [@Humaam-04-06](https://github.com/Humaam-04-06)

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Inspired by classic Windows operating systems
- Built with passion for interactive web experiences
- Special thanks to the open-source community

## 🐛 Known Issues

None at the moment! If you find any bugs, please open an issue.

## 💡 Contributing

Contributions are welcome! Feel free to:
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

<div align="center">
  <p>Made with ❤️ by Syed Humaam Ahmed</p>
  <p>⭐ Star this repo if you like it!</p>
</div>
