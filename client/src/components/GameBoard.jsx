import React from 'react';
import { useGame } from '../context/GameContext';

// Board cell positions for the 15x15 grid
const BOARD_LAYOUT = {
  // Red home (top-left)
  redHome: [
    [1, 1], [1, 2], [1, 3], [1, 4], [1, 5], [1, 6],
    [2, 1], [2, 2], [2, 3], [2, 4], [2, 5], [2, 6],
    [3, 1], [3, 2], [3, 3], [3, 4], [3, 5], [3, 6],
    [4, 1], [4, 2], [4, 3], [4, 4], [4, 5], [4, 6],
    [5, 1], [5, 2], [5, 3], [5, 4], [5, 5], [5, 6],
    [6, 1], [6, 2], [6, 3], [6, 4], [6, 5], [6, 6],
  ],
  // Green home (top-right)
  greenHome: [
    [1, 9], [1, 10], [1, 11], [1, 12], [1, 13], [1, 14],
    [2, 9], [2, 10], [2, 11], [2, 12], [2, 13], [2, 14],
    [3, 9], [3, 10], [3, 11], [3, 12], [3, 13], [3, 14],
    [4, 9], [4, 10], [4, 11], [4, 12], [4, 13], [4, 14],
    [5, 9], [5, 10], [5, 11], [5, 12], [5, 13], [5, 14],
    [6, 9], [6, 10], [6, 11], [6, 12], [6, 13], [6, 14],
  ],
  // Yellow home (bottom-left)
  yellowHome: [
    [9, 1], [9, 2], [9, 3], [9, 4], [9, 5], [9, 6],
    [10, 1], [10, 2], [10, 3], [10, 4], [10, 5], [10, 6],
    [11, 1], [11, 2], [11, 3], [11, 4], [11, 5], [11, 6],
    [12, 1], [12, 2], [12, 3], [12, 4], [12, 5], [12, 6],
    [13, 1], [13, 2], [13, 3], [13, 4], [13, 5], [13, 6],
    [14, 1], [14, 2], [14, 3], [14, 4], [14, 5], [14, 6],
  ],
  // Blue home (bottom-right)
  blueHome: [
    [9, 9], [9, 10], [9, 11], [9, 12], [9, 13], [9, 14],
    [10, 9], [10, 10], [10, 11], [10, 12], [10, 13], [10, 14],
    [11, 9], [11, 10], [11, 11], [11, 12], [11, 13], [11, 14],
    [12, 9], [12, 10], [12, 11], [12, 12], [12, 13], [12, 14],
    [13, 9], [13, 10], [13, 11], [13, 12], [13, 13], [13, 14],
    [14, 9], [14, 10], [14, 11], [14, 12], [14, 13], [14, 14],
  ],
};

// Path coordinates for each position (0-51)
const PATH_COORDINATES = [
  // Red start to green start (top edge going right)
  [7, 1], [7, 2], [7, 3], [7, 4], [7, 5], [7, 6],
  // Down to center
  [6, 7], [5, 7], [4, 7], [3, 7], [2, 7], [1, 7],
  // Right to green start
  [0, 7], [0, 8],
  // Green path (right edge going down)
  [1, 8], [2, 8], [3, 8], [4, 8], [5, 8], [6, 8],
  // To center
  [7, 9], [7, 10], [7, 11], [7, 12], [7, 13], [7, 14],
  // Down to yellow start
  [8, 14], [8, 13], [8, 12], [8, 11], [8, 10], [8, 9],
  // To center
  [8, 8], [9, 8], [10, 8], [11, 8], [12, 8], [13, 8],
  // Left to yellow start
  [14, 8], [14, 7],
  // Yellow path (bottom edge going left)
  [13, 7], [12, 7], [11, 7], [10, 7], [9, 7], [8, 7],
  // To center
  [7, 6], [7, 5], [7, 4], [7, 3], [7, 2], [7, 1],
  // Up to red start
  [7, 0], [6, 0], [5, 0], [4, 0], [3, 0], [2, 0],
];

// Home stretch coordinates
const HOME_STRETCH_COORDS = {
  red: [[6, 1], [6, 2], [6, 3], [6, 4], [6, 5], [6, 6]],
  green: [[1, 8], [2, 8], [3, 8], [4, 8], [5, 8], [6, 8]],
  yellow: [[8, 13], [8, 12], [8, 11], [8, 10], [8, 9], [8, 8]],
  blue: [[13, 6], [12, 6], [11, 6], [10, 6], [9, 6], [8, 6]],
};

// Starting positions on the board
const START_CELLS = {
  red: [7, 1],
  green: [1, 8],
  yellow: [8, 13],
  blue: [13, 6],
};

// Home entrance cells
const HOME_ENTRANCE = {
  red: [7, 6],
  green: [6, 8],
  yellow: [8, 9],
  blue: [9, 7],
};

export default function GameBoard() {
  const { gameState, movePiece } = useGame();
  const { pieces, currentPlayer, validMoves, selectedPiece } = gameState;

  // Create a 15x15 grid
  const grid = Array(15).fill(null).map(() => Array(15).fill(null));

  // Mark home areas
  const markHomeArea = (cells, color) => {
    cells.forEach(([r, c]) => {
      grid[r][c] = { type: 'home', color };
    });
  };

  markHomeArea(BOARD_LAYOUT.redHome, 'red');
  markHomeArea(BOARD_LAYOUT.greenHome, 'green');
  markHomeArea(BOARD_LAYOUT.yellowHome, 'yellow');
  markHomeArea(BOARD_LAYOUT.blueHome, 'blue');

  // Mark path
  PATH_COORDINATES.forEach((coord, index) => {
    const [r, c] = coord;
    if (!grid[r][c]) {
      grid[r][c] = { type: 'path', index };
    }
  });

  // Mark home stretches
  Object.entries(HOME_STRETCH_COORDS).forEach(([color, coords]) => {
    coords.forEach(([r, c], i) => {
      if (!grid[r][c] || grid[r][c].type === 'path') {
        grid[r][c] = { type: 'home-stretch', color, index: i };
      }
    });
  });

  // Mark center (finish area)
  for (let r = 6; r <= 8; r++) {
    for (let c = 6; c <= 8; c++) {
      if (!grid[r][c]) {
        grid[r][c] = { type: 'center' };
      }
    }
  }

  // Mark start cells
  Object.entries(START_CELLS).forEach(([color, [r, c]]) => {
    if (grid[r][c]) {
      grid[r][c].isStart = true;
      grid[r][c].startColor = color;
    }
  });

  // Get piece positions on board
  const getPiecesAtCell = (row, col) => {
    const cellPieces = [];
    Object.entries(pieces).forEach(([color, colorPieces]) => {
      colorPieces.forEach(piece => {
        if (piece.state === 'board') {
          const coord = PATH_COORDINATES[piece.position];
          if (coord && coord[0] === row && coord[1] === col) {
            cellPieces.push(piece);
          }
        } else if (piece.state === 'home-stretch') {
          const homeCoords = HOME_STRETCH_COORDS[piece.color];
          if (homeCoords) {
            const homeIndex = HOME_STRETCH_COORDS[piece.color].findIndex(
              ([r, c]) => r === row && c === col
            );
            if (homeIndex === piece.position || (typeof piece.position === 'number' && homeCoords[piece.position] && homeCoords[piece.position][0] === row && homeCoords[piece.position][1] === col)) {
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
        const startCoord = START_CELLS[currentPlayer];
        return startCoord && startCoord[0] === row && startCoord[1] === col;
      }
      if (typeof move.to === 'number') {
        const coord = PATH_COORDINATES[move.to];
        return coord && coord[0] === row && coord[1] === col;
      }
      if (typeof move.to === 'string' && move.to.startsWith('home-')) {
        const homeIndex = parseInt(move.to.split('-')[1]);
        const homeCoords = HOME_STRETCH_COORDS[currentPlayer];
        if (homeCoords && homeCoords[homeIndex]) {
          return homeCoords[homeIndex][0] === row && homeCoords[homeIndex][1] === col;
        }
      }
      return false;
    });
  };

  const getCellColor = (cell) => {
    if (!cell) return 'bg-white/5';
    
    switch (cell.type) {
      case 'home':
        switch (cell.color) {
          case 'red': return 'bg-red-500/30 border-red-500/50';
          case 'green': return 'bg-green-500/30 border-green-500/50';
          case 'yellow': return 'bg-yellow-500/30 border-yellow-500/50';
          case 'blue': return 'bg-blue-500/30 border-blue-500/50';
          default: return 'bg-white/10';
        }
      case 'path':
        if (cell.isStart) {
          switch (cell.startColor) {
            case 'red': return 'bg-red-500/40 border-red-400';
            case 'green': return 'bg-green-500/40 border-green-400';
            case 'yellow': return 'bg-yellow-500/40 border-yellow-400';
            case 'blue': return 'bg-blue-500/40 border-blue-400';
          }
        }
        return 'bg-white/10 border-white/20';
      case 'home-stretch':
        switch (cell.color) {
          case 'red': return 'bg-red-500/20 border-red-500/40';
          case 'green': return 'bg-green-500/20 border-green-500/40';
          case 'yellow': return 'bg-yellow-500/20 border-yellow-500/40';
          case 'blue': return 'bg-blue-500/20 border-blue-500/40';
          default: return 'bg-white/10';
        }
      case 'center':
        return 'bg-gradient-to-br from-red-500/20 via-green-500/20 to-blue-500/20 border-white/30';
      default:
        return 'bg-white/5';
    }
  };

  return (
    <div className="flex justify-center">
      <div className="grid grid-cols-15 gap-0.5 p-2 bg-black/30 rounded-2xl backdrop-blur-sm border border-white/10">
        {grid.map((row, rowIndex) =>
          row.map((cell, colIndex) => {
            const cellPieces = getPiecesAtCell(rowIndex, colIndex);
            const isValidTarget = isValidMoveTarget(rowIndex, colIndex);
            
            return (
              <div
                key={`${rowIndex}-${colIndex}`}
                className={`w-6 h-6 sm:w-8 sm:h-8 md:w-9 md:h-9 rounded-sm border flex items-center justify-center relative transition-all duration-200 ${getCellColor(cell)} ${
                  isValidTarget ? 'ring-2 ring-white/60 animate-pulse cursor-pointer' : ''
                }`}
                onClick={() => {
                  if (isValidTarget && validMoves.length > 0) {
                    movePiece(validMoves[0].pieceId);
                  }
                }}
              >
                {/* Start indicator */}
                {cell?.isStart && (
                  <span className="absolute -top-1 -right-1 text-xs">
                    {cell.startColor === 'red' && '🔴'}
                    {cell.startColor === 'green' && '🟢'}
                    {cell.startColor === 'yellow' && '🟡'}
                    {cell.startColor === 'blue' && '🔵'}
                  </span>
                )}
                
                {/* Pieces */}
                {cellPieces.length > 0 && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div
                      className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full shadow-lg border-2 border-white/50 ${
                        cellPieces[0].color === 'red' ? 'bg-red-500' :
                        cellPieces[0].color === 'green' ? 'bg-green-500' :
                        cellPieces[0].color === 'yellow' ? 'bg-yellow-400' :
                        'bg-blue-500'
                      } ${selectedPiece === cellPieces[0].id ? 'ring-2 ring-white animate-bounce' : ''}`}
                    ></div>
                  </div>
                )}

                {/* Valid move indicator */}
                {isValidTarget && cellPieces.length === 0 && (
                  <div className="w-3 h-3 bg-white/50 rounded-full animate-ping"></div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
