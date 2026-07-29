# 🎯 Virtual Ludu Game

A full-stack, professional Ludo game application that supports both **physical (local)** and **virtual (online with video chat)** gameplay. Built with modern web technologies for the best user experience.

![Virtual Ludu](https://img.shields.io/badge/Virtual-Ludu-purple) ![Version](https://img.shields.io/badge/version-1.0.0-blue) ![License](https://img.shields.io/badge/license-MIT-green)

## ✨ Features

### 🎮 Game Features
- **Classic Ludo Rules** - Authentic gameplay with all traditional rules
- **Local Multiplayer** - Play with friends on the same device (2-4 players)
- **Virtual Play** - Play online with integrated video conferencing
- **Real-time Chat** - In-game text chat with quick messages
- **Dice Animation** - Smooth 3D dice rolling animations
- **Piece Animations** - Visual feedback for moves and captures
- **Safe Squares** - Properly implemented safe zones
- **Capture Mechanics** - Send opponents back to home
- **Win Detection** - Automatic winner detection

### 📹 Virtual Conference Features
- **Video Chat** - See other players while playing
- **Voice Communication** - Talk to players in real-time
- **Screen Sharing** - Share your screen for better coordination
- **Mute/Unmute** - Control your audio
- **Camera Control** - Toggle video on/off
- **Room System** - Create or join game rooms

### 🎨 UI/UX Features
- **Modern Glassmorphism Design** - Beautiful translucent UI elements
- **Responsive Layout** - Works on all screen sizes
- **Dark Theme** - Easy on the eyes for long gaming sessions
- **Smooth Animations** - Polished transitions and effects
- **Loading States** - Visual feedback during operations
- **Empty States** - Helpful messages when no data
- **Sidebar Navigation** - Easy access to all features

### 👤 User Features
- **Authentication** - Login/Register system
- **User Profiles** - Customizable player profiles
- **Game History** - Track all past games
- **Statistics** - Win rate, rating, games played
- **Achievements** - Unlockable achievements
- **Settings** - Customize game experience

## 🛠️ Tech Stack

### Frontend
- **React 18** - Modern UI framework
- **Vite** - Fast build tool
- **Tailwind CSS** - Utility-first CSS framework
- **React Router** - Client-side routing
- **Context API** - State management

### Backend
- **Node.js** - JavaScript runtime
- **Express** - Web framework
- **WebSocket (ws)** - Real-time communication
- **REST API** - Standard API design

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ installed
- npm or yarn package manager

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd biohubcloud
```

2. **Install all dependencies**
```bash
npm run install:all
```

3. **Start development servers**
```bash
npm run dev
```

This will start:
- Frontend: http://localhost:5173
- Backend: http://localhost:3001

### Build for Production

```bash
npm run build
npm start
```

## 🎯 How to Play

### Local Game
1. Navigate to "Local Play" from the sidebar
2. Select number of players (2-4)
3. Click "Start Game"
4. Players take turns rolling the dice
5. Roll 6 to move a piece out of home
6. First to get all 4 pieces to the finish wins!

### Virtual Play
1. Navigate to "Virtual Play" from the sidebar
2. Create a new room or join an existing one
3. Enable your camera and microphone
4. See and talk to other players
5. Play the game together in real-time

### Game Rules
- **Starting**: Roll 6 to move a piece from home to the board
- **Movement**: Move pieces clockwise around the board
- **Capture**: Land on an opponent to send them back to home
- **Safe Squares**: Pieces on safe squares cannot be captured
- **Home Stretch**: Enter the home stretch after completing the circuit
- **Winning**: Be the first to get all 4 pieces to the center

## 📁 Project Structure

```
biohubcloud/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── context/        # React context providers
│   │   ├── hooks/          # Custom hooks
│   │   ├── utils/          # Utility functions
│   │   └── assets/         # Static assets
│   ├── public/             # Public files
│   └── package.json
├── server/                 # Node.js backend
│   ├── src/
│   │   ├── index.js        # Main server file
│   │   ├── routes/         # API routes
│   │   └── middleware/     # Express middleware
│   └── package.json
├── package.json
└── README.md
```

## 🌐 Deployment

### Deploy to Netlify

1. Build the project:
```bash
npm run build
```

2. Deploy the `client/dist` folder to Netlify

3. For the backend, deploy the `server` folder to a Node.js hosting service (Heroku, Railway, etc.)

### Environment Variables
```
PORT=3001                    # Server port
CLIENT_URL=http://localhost:5173  # Frontend URL
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License.

## 🎉 Acknowledgments

- Built with ❤️ for Ludo enthusiasts worldwide
- Inspired by traditional board games
- Designed for modern gaming experience

---

**Made with ❤️ by Virtual Ludu Team**
