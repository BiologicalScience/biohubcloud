import React, { useState } from 'react';
import { useGame } from '../context/GameContext';

// Realistic Ludo Board - 15x15 grid
// Each cell is mapped to either a path position or special area

// Path positions (0-51) mapped to board coordinates
// Starting from red's start position, going clockwise
const PATH_CELLS = [
  // Bottom left to top left (red's path start)
  { row: 6, col: 1 }, { row: 6, col: 2 }, { row: 6, col: 3 }, { row: 6, col: 4 }, { row: 6, col: 5 },
  { row: 5, col: 6 }, { row: 4, col: 6 }, { row: 3, col: 6 }, { row: 2, col: 6 }, { row: 1, col: 6 },
  { row: 0, col: 6 }, { row: 0, col: 7 },
  // Top left to top right (green's path)
  { row: 0, col: 8 }, { row: 1, col: 8 }, { row: 2, col: 8 }, { row: 3, col: 8 }, { row: 4, col: 8 }, { row: 5, col: 8 },
  { row: 6, col: 9 }, { row: 6, col: 10 }, { row: 6, col: 11 }, { row: 6, col: 12 }, { row: 6, col: 13 }, { row: 6, col: 14 },
  { row: 7, col: 14 }, { row: 8, col: 14 },
  // Top right to bottom right (yellow's path)
  { row: 8, col: 14 }, { row: 8, col: 13 }, { row: 8, col: 12 }, { row: 8, col: 11 }, { row: 8, col: 10 }, { row: 8, col: 9 },
  { row: 9, col: 8 }, { row: 10, col: 8 }, { row: 11, col: 8 }, { row: 12, col: 8 }, { row: 13, col: 8 }, { row: 14, col: 8 },
  { row: 14, col: 7 }, { row: 14, col: 6 },
  // Bottom right to bottom left (blue's path)
  { row: 14, col: 6 }, { row: 14, col: 5 }, { row: 14, col: 4 }, { row: 14, col: 3 }, { row: 14, col: 2 }, { row: 14, col: 1 },
  { row: 13, col: 0 }, { row: 12, col: 0 }, { row: 11, col: 0 }, { row: 10, col: 0 }, { row: 9, col: 0 }, { row: 8, col: 0 },
  { row: 7, col: 0 }, { row: 7, col: 1 },
];

// Correct path for each color (52 steps around the board)
const COLOR_PATHS = {
  red: [
    {row:6,col:1},{row:6,col:2},{row:6,col:3},{row:6,col:4},{row:6,col:5},
    {row:5,col:6},{row:4,col:6},{row:3,col:6},{row:2,col:6},{row:1,col:6},{row:0,col:6},
    {row:0,col:7},{row:0,col:8},{row:1,col:8},{row:2,col:8},{row:3,col:8},{row:4,col:8},{row:5,col:8},
    {row:6,col:9},{row:6,col:10},{row:6,col:11},{row:6,col:12},{row:6,col:13},{row:6,col:14},
    {row:7,col:14},{row:8,col:14},{row:8,col:13},{row:8,col:12},{row:8,col:11},{row:8,col:10},{row:8,col:9},
    {row:9,col:8},{row:10,col:8},{row:11,col:8},{row:12,col:8},{row:13,col:8},{row:14,col:8},
    {row:14,col:7},{row:14,col:6},{row:14,col:5},{row:14,col:4},{row:14,col:3},{row:14,col:2},{row:14,col:1},
    {row:13,col:0},{row:12,col:0},{row:11,col:0},{row:10,col:0},{row:9,col:0},{row:8,col:0},
    {row:7,col:0},{row:7,col:1}
  ],
  green: [
    {row:0,col:8},{row:1,col:8},{row:2,col:8},{row:3,col:8},{row:4,col:8},{row:5,col:8},
    {row:6,col:9},{row:6,col:10},{row:6,col:11},{row:6,col:12},{row:6,col:13},{row:6,col:14},
    {row:7,col:14},{row:8,col:14},{row:8,col:13},{row:8,col:12},{row:8,col:11},{row:8,col:10},{row:8,col:9},
    {row:9,col:8},{row:10,col:8},{row:11,col:8},{row:12,col:8},{row:13,col:8},{row:14,col:8},
    {row:14,col:7},{row:14,col:6},{row:14,col:5},{row:14,col:4},{row:14,col:3},{row:14,col:2},{row:14,col:1},
    {row:13,col:0},{row:12,col:0},{row:11,col:0},{row:10,col:0},{row:9,col:0},{row:8,col:0},
    {row:7,col:0},{row:6,col:0},{row:6,col:1},{row:6,col:2},{row:6,col:3},{row:6,col:4},{row:6,col:5},
    {row:5,col:6},{row:4,col:6},{row:3,col:6},{row:2,col:6},{row:1,col:6},{row:0,col:6},
    {row:0,col:7}
  ],
  yellow: [
    {row:8,col:13},{row:8,col:12},{row:8,col:11},{row:8,col:10},{row:8,col:9},
    {row:9,col:8},{row:10,col:8},{row:11,col:8},{row:12,col:8},{row:13,col:8},{row:14,col:8},
    {row:14,col:7},{row:14,col:6},{row:14,col:5},{row:14,col:4},{row:14,col:3},{row:14,col:2},{row:14,col:1},
    {row:13,col:0},{row:12,col:0},{row:11,col:0},{row:10,col:0},{row:9,col:0},{row:8,col:0},
    {row:7,col:0},{row:6,col:0},{row:6,col:1},{row:6,col:2},{row:6,col:3},{row:6,col:4},{row:6,col:5},
    {row:5,col:6},{row:4,col:6},{row:3,col:6},{row:2,col:6},{row:1,col:6},{row:0,col:6},
    {row:0,col:7},{row:0,col:8},{row:1,col:8},{row:2,col:8},{row:3,col:8},{row:4,col:8},{row:5,col:8},
    {row:6,col:9},{row:6,col:10},{row:6,col:11},{row:6,col:12},{row:6,col:13},{row:6,col:14},
    {row:7,col:14}
  ],
  blue: [
    {row:14,col:5},{row:14,col:4},{row:14,col:3},{row:14,col:2},{row:14,col:1},
    {row:13,col:0},{row:12,col:0},{row:11,col:0},{row:10,col:0},{row:9,col:0},{row:8,col:0},
    {row:7,col:0},{row:6,col:0},{row:6,col:1},{row:6,col:2},{row:6,col:3},{row:6,col:4},{row:6,col:5},
    {row:5,col:6},{row:4,col:6},{row:3,col:6},{row:2,col:6},{row:1,col:6},{row:0,col:6},
    {row:0,col:7},{row:0,col:8},{row:1,col:8},{row:2,col:8},{row:3,col:8},{row:4,col:8},{row:5,col:8},
    {row:6,col:9},{row:6,col:10},{row:6,col:11},{row:6,col:12},{row:6,col:13},{row:6,col:14},
    {row:7,col:14},{row:8,col:14},{row:8,col:13},{row:8,col:12},{row:8,col:11},{row:8,col:10},{row:8,col:9},
    {row:9,col:8},{row:10,col:8},{row:11,col:8},{row:12,col:8},{row:13,col:8},{row:14,col:8},
    {row:14,col:7}
  ]
};

// Home stretch paths (6 steps to finish)
const HOME_STRETCH = {
  red: [{row:7,col:2},{row:7,col:3},{row:7,col:4},{row:7,col:5},{row:7,col:6},{row:7,col:7}],
  green: [{row:2,col:7},{row:3,col:7},{row:4,col:7},{row:5,col:7},{row:6,col:7},{row:7,col:7}],
  yellow: [{row:7,col:12},{row:7,col:11},{row:7,col:10},{row:7,col:9},{row:7,col:8},{row:7,col:7}],
  blue: [{row:12,col:7},{row:11,col:7},{row:10,col:7},{row:9,col:7},{row:8,col:7},{row:7,col:7}]
};

// Starting positions for each color
const START_POSITIONS = {
  red: { row: 6, col: 1 },
  green: { row: 0, col: 8 },
  yellow: { row: 8, col: 13 },
  blue: { row: 14, col: 6 }
};

// Safe positions (stars)
const SAFE_POSITIONS = [
  { row: 6, col: 1 },   // Red start
  { row: 2, col: 6 },   // Safe
  { row: 0, col: 8 },   // Green start
  { row: 6, col: 12 },  // Safe
  { row: 8, col: 13 },  // Yellow start
  { row: 12, col: 8 },  // Safe
  { row: 14, col: 6 },  // Blue start
  { row: 8, col: 2 }    // Safe
];

// Home base positions for pieces
const HOME_BASES = {
  red: [{row:2,col:2},{row:2,col:4},{row:4,col:2},{row:4,col:4}],
  green: [{row:2,col:10},{row:2,col:12},{row:4,col:10},{row:4,col:12}],
  yellow: [{row:10,col:10},{row:10,col:12},{row:12,col:10},{row:12,col:12}],
  blue: [{row:10,col:2},{row:10,col:4},{row:12,col:2},{row:12,col:4}]
};

export default function GameBoard() {
  const { gameState, movePiece } = useGame();
  const { pieces, currentPlayer, validMoves, selectedPiece } = gameState;
  const [hoveredCell, setHoveredCell] = useState(null);

  // Check if a cell is a safe position
  const isSafe = (row, col) => {
    return SAFE_POSITIONS.some(pos => pos.row === row && pos.col === col);
  };

  // Get pieces at a specific cell
  const getPiecesAtCell = (row, col) => {
    const cellPieces = [];
    Object.entries(pieces).forEach(([color, colorPieces]) => {
      colorPieces.forEach(piece => {
        if (piece.state === 'home') {
          // Check if piece is in home base
          const homeBase = HOME_BASES[color];
          const homeIndex = parseInt(piece.id.slice(-1)) - 1;
          if (homeBase[homeIndex] && homeBase[homeIndex].row === row && homeBase[homeIndex].col === col) {
            cellPieces.push(piece);
          }
        } else if (piece.state === 'board') {
          const path = COLOR_PATHS[color];
          if (path && path[piece.position]) {
            const pos = path[piece.position];
            if (pos.row === row && pos.col === col) {
              cellPieces.push(piece);
            }
          }
        } else if (piece.state === 'home-stretch') {
          const stretch = HOME_STRETCH[color];
          if (stretch && stretch[piece.position]) {
            const pos = stretch[piece.position];
            if (pos.row === row && pos.col === col) {
              cellPieces.push(piece);
            }
          }
        }
      });
    });
    return cellPieces;
  };

  // Check if cell is a valid move target
  const isValidMoveTarget = (row, col) => {
    return validMoves.some(move => {
      if (move.to === 'start') {
        const start = START_POSITIONS[currentPlayer];
        return start && start.row === row && start.col === col;
      }
      if (typeof move.to === 'number') {
        const path = COLOR_PATHS[currentPlayer];
        if (path && path[move.to]) {
          return path[move.to].row === row && path[move.to].col === col;
        }
      }
      if (typeof move.to === 'string' && move.to.startsWith('home-')) {
        const homeIndex = parseInt(move.to.split('-')[1]);
        const stretch = HOME_STRETCH[currentPlayer];
        if (stretch && stretch[homeIndex]) {
          return stretch[homeIndex].row === row && stretch[homeIndex].col === col;
        }
      }
      return false;
    });
  };

  // Get cell background color
  const getCellStyle = (row, col) => {
    // Home bases
    if (row >= 1 && row <= 5 && col >= 1 && col <= 5) {
      return 'bg-red-500 border-red-700';
    }
    if (row >= 1 && row <= 5 && col >= 9 && col <= 13) {
      return 'bg-green-500 border-green-700';
    }
    if (row >= 9 && row <= 13 && col >= 9 && col <= 13) {
      return 'bg-yellow-400 border-yellow-600';
    }
    if (row >= 9 && row <= 13 && col >= 1 && col <= 5) {
      return 'bg-blue-500 border-blue-700';
    }
    
    // Center (finish)
    if (row >= 6 && row <= 8 && col >= 6 && col <= 8) {
      return 'bg-gradient-to-br from-red-400 via-green-400 to-blue-400 border-white';
    }
    
    // Home stretches
    if (row === 7 && col >= 1 && col <= 6) return 'bg-red-300 border-red-500';
    if (row === 7 && col >= 8 && col <= 13) return 'bg-yellow-300 border-yellow-500';
    if (col === 7 && row >= 1 && row <= 6) return 'bg-green-300 border-green-500';
    if (col === 7 && row >= 8 && row <= 13) return 'bg-blue-300 border-blue-500';
    
    // Path cells
    const isPath = COLOR_PATHS.red.some(p => p.row === row && p.col === col) ||
                   COLOR_PATHS.green.some(p => p.row === row && p.col === col) ||
                   COLOR_PATHS.yellow.some(p => p.row === row && p.col === col) ||
                   COLOR_PATHS.blue.some(p => p.row === row && p.col === col);
    
    if (isPath) {
      if (isSafe(row, col)) {
        return 'bg-white border-gray-400';
      }
      return 'bg-white border-gray-300';
    }
    
    // Home base inner area
    if ((row === 2 || row === 4) && (col === 2 || col === 4)) return 'bg-white border-red-600';
    if ((row === 2 || row === 4) && (col === 10 || col === 12)) return 'bg-white border-green-600';
    if ((row === 10 || row === 12) && (col === 10 || col === 12)) return 'bg-white border-yellow-600';
    if ((row === 10 || row === 12) && (col === 2 || col === 4)) return 'bg-white border-blue-600';
    
    return 'bg-gray-200 border-gray-300';
  };

  // Check if cell is empty (not path, not home, not center)
  const isEmpty = (row, col) => {
    const style = getCellStyle(row, col);
    return style.includes('bg-gray-200');
  };

  const cellPieces = {};
  for (let r = 0; r < 15; r++) {
    for (let c = 0; c < 15; c++) {
      cellPieces[`${r}-${c}`] = getPiecesAtCell(r, c);
    }
  }

  return (
    <div className="w-full flex justify-center items-center p-1 sm:p-2">
      <div 
        className="grid gap-0 border-4 border-gray-800 rounded-lg shadow-2xl bg-gray-800"
        style={{ 
          gridTemplateColumns: 'repeat(15, minmax(0, 1fr))',
          width: 'min(95vw, 550px)', 
          height: 'min(95vw, 550px)',
          aspectRatio: '1/1'
        }}
      >
        {Array.from({ length: 15 }, (_, row) =>
          Array.from({ length: 15 }, (_, col) => {
            const pieces = cellPieces[`${row}-${col}`] || [];
            const isValid = isValidMoveTarget(row, col);
            const isSafeCell = isSafe(row, col);
            const isHovered = hoveredCell?.[0] === row && hoveredCell?.[1] === col;
            const isEmptyCell = isEmpty(row, col);
            
            return (
              <div
                key={`${row}-${col}`}
                className={`
                  border flex items-center justify-center relative transition-all duration-150
                  ${getCellStyle(row, col)}
                  ${isValid ? 'ring-2 ring-yellow-400 ring-inset cursor-pointer z-10' : ''}
                  ${isHovered && !isEmptyCell ? 'brightness-110' : ''}
                  ${isEmptyCell ? 'border-transparent' : ''}
                `}
                onMouseEnter={() => setHoveredCell([row, col])}
                onMouseLeave={() => setHoveredCell(null)}
                onClick={() => {
                  if (isValid && validMoves.length > 0) {
                    movePiece(validMoves[0].pieceId);
                  }
                }}
              >
                {/* Safe star indicator */}
                {isSafeCell && pieces.length === 0 && (
                  <span className="text-[8px] sm:text-xs text-gray-500">★</span>
                )}
                
                {/* Home base circle indicators */}
                {((row === 2 || row === 4) && (col === 2 || col === 4)) && pieces.length === 0 && (
                  <div className="w-3 h-3 sm:w-4 sm:h-4 rounded-full border-2 border-red-600 bg-red-100"></div>
                )}
                {((row === 2 || row === 4) && (col === 10 || col === 12)) && pieces.length === 0 && (
                  <div className="w-3 h-3 sm:w-4 sm:h-4 rounded-full border-2 border-green-600 bg-green-100"></div>
                )}
                {((row === 10 || row === 12) && (col === 10 || col === 12)) && pieces.length === 0 && (
                  <div className="w-3 h-3 sm:w-4 sm:h-4 rounded-full border-2 border-yellow-600 bg-yellow-100"></div>
                )}
                {((row === 10 || row === 12) && (col === 2 || col === 4)) && pieces.length === 0 && (
                  <div className="w-3 h-3 sm:w-4 sm:h-4 rounded-full border-2 border-blue-600 bg-blue-100"></div>
                )}
                
                {/* Game pieces */}
                {pieces.length > 0 && (
                  <div
                    className={`absolute rounded-full shadow-lg border-2 border-white flex items-center justify-center
                      ${pieces[0].color === 'red' ? 'bg-red-500' : ''}
                      ${pieces[0].color === 'green' ? 'bg-green-500' : ''}
                      ${pieces[0].color === 'yellow' ? 'bg-yellow-400' : ''}
                      ${pieces[0].color === 'blue' ? 'bg-blue-500' : ''}
                      ${selectedPiece === pieces[0].id ? 'ring-2 ring-yellow-300 animate-pulse' : ''}
                      ${isValid ? 'animate-bounce' : ''}
                    `}
                    style={{
                      width: pieces.length > 1 ? '55%' : '70%',
                      height: pieces.length > 1 ? '55%' : '70%',
                    }}
                  >
                    {pieces.length > 1 && (
                      <span className="text-[8px] sm:text-[10px] font-bold text-white">{pieces.length}</span>
                    )}
                  </div>
                )}
                
                {/* Valid move indicator */}
                {isValid && pieces.length === 0 && (
                  <div className="w-2 h-2 sm:w-3 sm:h-3 bg-yellow-400 rounded-full animate-ping"></div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
