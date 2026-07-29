import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';

const GameContext = createContext(null);

const BOARD_SIZE = 15;
const HOME_STRETCH = 6;

// Safe squares on the board
const SAFE_SQUARES = [0, 8, 13, 21, 26, 34, 39, 47];

// Starting positions for each color
const START_POSITIONS = {
  red: 0,
  green: 13,
  yellow: 26,
  blue: 39
};

// Path for each color (52 squares to traverse)
const generatePath = (start) => {
  const path = [];
  for (let i = 0; i < 52; i++) {
    path.push((start + i) % 52);
  }
  return path;
};

const PATHS = {
  red: generatePath(0),
  green: generatePath(13),
  yellow: generatePath(26),
  blue: generatePath(39)
};

// Home stretch paths
const HOME_STRETCH_PATHS = {
  red: [52, 53, 54, 55, 56, 57],
  green: [58, 59, 60, 61, 62, 63],
  yellow: [64, 65, 66, 67, 68, 69],
  blue: [70, 71, 72, 73, 74, 75]
};

const INITIAL_PIECES = {
  red: [
    { id: 'r1', position: -1, state: 'home', color: 'red' },
    { id: 'r2', position: -1, state: 'home', color: 'red' },
    { id: 'r3', position: -1, state: 'home', color: 'red' },
    { id: 'r4', position: -1, state: 'home', color: 'red' }
  ],
  green: [
    { id: 'g1', position: -1, state: 'home', color: 'green' },
    { id: 'g2', position: -1, state: 'home', color: 'green' },
    { id: 'g3', position: -1, state: 'home', color: 'green' },
    { id: 'g4', position: -1, state: 'home', color: 'green' }
  ],
  yellow: [
    { id: 'y1', position: -1, state: 'home', color: 'yellow' },
    { id: 'y2', position: -1, state: 'home', color: 'yellow' },
    { id: 'y3', position: -1, state: 'home', color: 'yellow' },
    { id: 'y4', position: -1, state: 'home', color: 'yellow' }
  ],
  blue: [
    { id: 'b1', position: -1, state: 'home', color: 'blue' },
    { id: 'b2', position: -1, state: 'home', color: 'blue' },
    { id: 'b3', position: -1, state: 'home', color: 'blue' },
    { id: 'b4', position: -1, state: 'home', color: 'blue' }
  ]
};

export function GameProvider({ children }) {
  const [gameState, setGameState] = useState({
    pieces: JSON.parse(JSON.stringify(INITIAL_PIECES)),
    currentPlayer: 'red',
    diceValue: null,
    isRolling: false,
    gameStarted: false,
    gameOver: false,
    winner: null,
    players: [],
    moveHistory: [],
    consecutiveSixes: 0,
    mustMove: false,
    selectedPiece: null,
    validMoves: []
  });

  const [gameMode, setGameMode] = useState('local'); // local, virtual, online
  const [roomId, setRoomId] = useState(null);
  const wsRef = useRef(null);
  const [chatMessages, setChatMessages] = useState([]);

  const initializeGame = useCallback((players) => {
    const colors = ['red', 'green', 'yellow', 'blue'];
    const gamePlayers = players.map((p, i) => ({
      ...p,
      color: colors[i],
      isReady: true
    }));

    setGameState({
      pieces: JSON.parse(JSON.stringify(INITIAL_PIECES)),
      currentPlayer: 'red',
      diceValue: null,
      isRolling: false,
      gameStarted: true,
      gameOver: false,
      winner: null,
      players: gamePlayers,
      moveHistory: [],
      consecutiveSixes: 0,
      mustMove: false,
      selectedPiece: null,
      validMoves: []
    });
    setChatMessages([]);
  }, []);

  const rollDice = useCallback(() => {
    if (gameState.isRolling || gameState.gameOver) return;
    
    setGameState(prev => ({ ...prev, isRolling: true }));
    
    // Animate dice roll
    const rolls = 10;
    let count = 0;
    const interval = setInterval(() => {
      const randomValue = Math.floor(Math.random() * 6) + 1;
      setGameState(prev => ({ ...prev, diceValue: randomValue }));
      count++;
      if (count >= rolls) {
        clearInterval(interval);
        const finalValue = Math.floor(Math.random() * 6) + 1;
        setGameState(prev => ({ ...prev, diceValue: finalValue, isRolling: false }));
        
        // Calculate valid moves
        setTimeout(() => {
          calculateValidMoves(finalValue);
        }, 300);
      }
    }, 80);
  }, [gameState.isRolling, gameState.gameOver]);

  const calculateValidMoves = useCallback((diceValue) => {
    const currentColor = gameState.currentPlayer;
    const pieces = gameState.pieces[currentColor];
    const validMoves = [];

    pieces.forEach(piece => {
      if (piece.state === 'home' && diceValue === 6) {
        validMoves.push({ pieceId: piece.id, from: -1, to: 'start' });
      } else if (piece.state === 'board') {
        const newPosition = piece.position + diceValue;
        const path = PATHS[currentColor];
        if (newPosition < 52) {
          validMoves.push({ pieceId: piece.id, from: piece.position, to: newPosition });
        } else if (newPosition >= 52 && newPosition < 52 + HOME_STRETCH) {
          const homeIndex = newPosition - 52;
          const homePath = HOME_STRETCH_PATHS[currentColor];
          if (homeIndex < homePath.length) {
            validMoves.push({ pieceId: piece.id, from: piece.position, to: `home-${homeIndex}` });
          }
        }
      } else if (piece.state === 'home-stretch') {
        const homePath = HOME_STRETCH_PATHS[currentColor];
        const currentIndex = homePath.indexOf(piece.position);
        const newIndex = currentIndex + diceValue;
        if (newIndex < HOME_STRETCH) {
          validMoves.push({ pieceId: piece.id, from: piece.position, to: `home-${newIndex}` });
        } else if (newIndex === HOME_STRETCH - 1) {
          validMoves.push({ pieceId: piece.id, from: piece.position, to: 'finished' });
        }
      }
    });

    setGameState(prev => ({ ...prev, validMoves, mustMove: validMoves.length > 0 }));
  }, [gameState.currentPlayer, gameState.pieces]);

  const movePiece = useCallback((pieceId) => {
    const validMove = gameState.validMoves.find(m => m.pieceId === pieceId);
    if (!validMove) return;

    const currentColor = gameState.currentPlayer;
    const diceValue = gameState.diceValue;

    setGameState(prev => {
      const newPieces = { ...prev.pieces };
      const colorPieces = [...newPieces[currentColor]];
      const pieceIndex = colorPieces.findIndex(p => p.id === pieceId);
      const piece = { ...colorPieces[pieceIndex] };

      // Handle moving from home
      if (piece.state === 'home' && diceValue === 6) {
        piece.state = 'board';
        piece.position = START_POSITIONS[currentColor];
      } else if (piece.state === 'board') {
        const newPos = piece.position + diceValue;
        if (newPos < 52) {
          piece.position = newPos;
        } else if (newPos >= 52 && newPos < 52 + HOME_STRETCH) {
          piece.state = 'home-stretch';
          piece.position = HOME_STRETCH_PATHS[currentColor][newPos - 52];
        }
      } else if (piece.state === 'home-stretch') {
        const homePath = HOME_STRETCH_PATHS[currentColor];
        const currentIndex = homePath.indexOf(piece.position);
        const newIndex = currentIndex + diceValue;
        if (newIndex < HOME_STRETCH - 1) {
          piece.position = homePath[newIndex];
        } else if (newIndex === HOME_STRETCH - 1) {
          piece.state = 'finished';
          piece.position = -2;
        }
      }

      // Check for capture
      if (piece.state === 'board') {
        const path = PATHS[currentColor];
        const boardPos = path[piece.position];
        
        Object.keys(newPieces).forEach(color => {
          if (color !== currentColor) {
            newPieces[color].forEach((p, i) => {
              if (p.state === 'board') {
                const otherPath = PATHS[color];
                const otherBoardPos = otherPath[p.position];
                if (otherBoardPos === boardPos && !SAFE_SQUARES.includes(boardPos)) {
                  newPieces[color][i] = { ...p, state: 'home', position: -1 };
                }
              }
            });
          }
        });
      }

      colorPieces[pieceIndex] = piece;
      newPieces[currentColor] = colorPieces;

      // Check for winner
      const allFinished = colorPieces.every(p => p.state === 'finished');
      let winner = null;
      let gameOver = false;
      if (allFinished) {
        winner = currentColor;
        gameOver = true;
      }

      // Determine next player
      let nextPlayer = currentPlayer;
      let consecutiveSixes = prev.consecutiveSixes;
      
      if (diceValue === 6 && !gameOver) {
        consecutiveSixes++;
        if (consecutiveSixes >= 3) {
          consecutiveSixes = 0;
          nextPlayer = getNextPlayer(currentPlayer, prev.players);
        } else {
          nextPlayer = currentPlayer; // Roll again
        }
      } else {
        consecutiveSixes = 0;
        if (!gameOver) {
          nextPlayer = getNextPlayer(currentPlayer, prev.players);
        }
      }

      return {
        ...prev,
        pieces: newPieces,
        currentPlayer: nextPlayer,
        diceValue: null,
        validMoves: [],
        mustMove: false,
        selectedPiece: null,
        consecutiveSixes,
        winner,
        gameOver,
        moveHistory: [...prev.moveHistory, { player: currentColor, pieceId, diceValue, timestamp: Date.now() }]
      };
    });
  }, [gameState.currentPlayer, gameState.diceValue, gameState.validMoves, gameState.pieces]);

  const getNextPlayer = (currentPlayer, players) => {
    const colors = ['red', 'green', 'yellow', 'blue'];
    const currentIndex = colors.indexOf(currentPlayer);
    return colors[(currentIndex + 1) % 4];
  };

  const addChatMessage = useCallback((message) => {
    setChatMessages(prev => [...prev, { ...message, timestamp: Date.now() }]);
  }, []);

  const resetGame = useCallback(() => {
    setGameState({
      pieces: JSON.parse(JSON.stringify(INITIAL_PIECES)),
      currentPlayer: 'red',
      diceValue: null,
      isRolling: false,
      gameStarted: false,
      gameOver: false,
      winner: null,
      players: [],
      moveHistory: [],
      consecutiveSixes: 0,
      mustMove: false,
      selectedPiece: null,
      validMoves: []
    });
    setChatMessages([]);
  }, []);

  return (
    <GameContext.Provider value={{
      gameState,
      gameMode,
      setGameMode,
      roomId,
      setRoomId,
      initializeGame,
      rollDice,
      movePiece,
      resetGame,
      chatMessages,
      addChatMessage
    }}>
      {children}
    </GameContext.Provider>
  );
}

export const useGame = () => {
  const context = useContext(GameContext);
  if (!context) throw new Error('useGame must be used within GameProvider');
  return context;
};
