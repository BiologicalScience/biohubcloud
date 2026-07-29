import React, { useState } from 'react';
import { useGame } from '../context/GameContext';

// Board cell positions for the 15x15 grid
const BOARD_LAYOUT = {
  redHome: [
    [1, 1], [1, 2], [1, 3], [1, 4], [1, 5], [1, 6],
    [2, 1], [2, 2], [2, 3], [2, 4], [2, 5], [2, 6],
    [3, 1], [3, 2], [3, 3], [3, 4], [3, 5], [3, 6],
    [4, 1], [4, 2], [4, 3], [4, 4], [4, 5], [4, 6],
    [5, 1], [5, 2], [5, 3], [5, 4], [5, 5], [5, 6],
    [6, 1], [6, 2], [6, 3], [6, 4], [6, 5], [6, 6],
  ],
  greenHome: [
    [1, 9], [1, 10], [1, 11], [1, 12], [1, 13], [1, 14],
    [2, 9], [2, 10], [2, 11], [2, 12], [2, 13], [2, 14],
    [3, 9], [3, 10], [3, 11], [3, 12], [3, 13], [3, 14],
    [4, 9], [4, 10], [4, 11], [4, 12], [4, 13], [4, 14],
    [5, 9], [5, 10], [5, 11], [5, 12], [5, 13], [5, 14],
    [6, 9], [6, 10], [6, 11], [6, 12], [6, 13], [6, 14],
  ],
  yellowHome: [
    [9, 1], [9, 2], [9, 3], [9, 4], [9, 5], [9, 6],
    [10, 1], [10, 2], [10, 3], [10, 4], [10, 5], [10, 6],
    [11, 1], [11, 2], [11, 3], [11, 4], [11, 5], [11, 6],
    [12, 1], [12, 2], [12, 3], [12, 4], [12, 5], [12, 6],
    [13, 1], [13, 2], [13, 3], [13, 4], [13, 5], [13, 6],
    [14, 1], [14, 2], [14, 3], [14, 4], [14, 5], [14, 6],
  ],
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
  [7, 1], [7, 2], [7, 3], [7, 4], [7, 5], [7, 6],
  [6, 7], [5, 7], [4, 7], [3, 7], [2, 7], [1, 7],
  [0, 7], [0, 8],
  [1, 8], [2, 8], [3, 8], [4, 8], [5, 8], [6, 8],
  [7, 9], [7, 10], [7, 11], [7, 12], [7, 13], [7, 14],
  [8, 14], [8, 13], [8, 12], [8, 11], [8, 10], [8, 9],
  [8, 8], [9, 8], [10, 8], [11, 8], [12, 8], [13, 8],
  [14, 8], [14, 7],
  [13, 7], [12, 7], [11, 7], [10, 7], [9, 7], [8, 7],
  [7, 6], [7, 5], [7, 4], [7, 3], [7, 2], [7, 1],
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

export default function GameBoard() {
  const { gameState, movePiece } = useGame();
  const { pieces, currentPlayer, validMoves, selectedPiece } = gameState;
  const [hoveredCell, setHoveredCell] = useState(null);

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
            const homeIndex = homeCoords.findIndex(
              ([r, c]) => r === row && c === col
            );
            if (homeIndex >= 0) {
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
          case 'red': return 'bg-red-500/40 border-red-500/60';
          case 'green': return 'bg-green-500/40 border-green-500/60';
          case 'yellow': return 'bg-yellow-500/40 border-yellow-500/60';
          case 'blue': return 'bg-blue-500/40 border-blue-500/60';
          default: return 'bg-white/10';
        }
      case 'path':
        if (cell.isStart) {
          switch (cell.startColor) {
            case 'red': return 'bg-red-500/50 border-red-400';
            case 'green': return 'bg-green-500/50 border-green-400';
            case 'yellow': return 'bg-yellow-500/50 border-yellow-400';
            case 'blue': return 'bg-blue-500/50 border-blue-400';
          }
        }
        return 'bg-white/10 border-white/20';
      case 'home-stretch':
        switch (cell.color) {
          case 'red': return 'bg-red-500/30 border-red-500/50';
          case 'green': return 'bg-green-500/30 border-green-500/50';
          case 'yellow': return 'bg-yellow-500/30 border-yellow-500/50';
          case 'blue': return 'bg-blue-500/30 border-blue-500/50';
          default: return 'bg-white/10';
        }
      case 'center':
        return 'bg-gradient-to-br from-red-500/30 via-green-500/30 to-blue-500/30 border-white/40';
      default:
        return 'bg-white/5';
    }
  };

  return (
    <div className="w-full flex justify-center items-center p-2">
      <div className="grid grid-cols-15 gap-0.5 sm:gap-1 p-2 sm:p-3 bg-black/40 rounded-xl sm:rounded-2xl backdrop-blur-sm border border-white/10 shadow-2xl"
           style={{ 
             width: 'min(90vw, 500px)', 
             height: 'min(90vw, 500px)',
             aspectRatio: '1/1'
           }}>
        {grid.map((row, rowIndex) =>
          row.map((cell, colIndex) => {
            const cellPieces = getPiecesAtCell(rowIndex, colIndex);
            const isValidTarget = isValidMoveTarget(rowIndex, colIndex);
            const isHovered = hoveredCell?.[0] === rowIndex && hoveredCell?.[1] === colIndex;
            
            return (
              <div
                key={`${rowIndex}-${colIndex}`}
                className={`rounded-sm sm:rounded border flex items-center justify-center relative transition-all duration-200 ${getCellColor(cell)} ${
                  isValidTarget ? 'ring-1 sm:ring-2 ring-white/70 animate-pulse cursor-pointer' : ''
                } ${isHovered ? 'scale-110 z-10' : ''}`}
                style={{ 
                  width: '100%', 
                  height: '100%',
                  aspectRatio: '1/1'
                }}
                onMouseEnter={() => setHoveredCell([rowIndex, colIndex])}
                onMouseLeave={() => setHoveredCell(null)}
                onClick={() => {
                  if (isValidTarget && validMoves.length > 0) {
                    movePiece(validMoves[0].pieceId);
                  }
                }}
              >
                {/* Start indicator */}
                {cell?.isStart && (
                  <span className="absolute -top-0.5 -right-0.5 text-[8px] sm:text-xs">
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
                      className={`rounded-full shadow-lg border-2 border-white/60 ${
                        cellPieces[0].color === 'red' ? 'bg-red-500' :
                        cellPieces[0].color === 'green' ? 'bg-green-500' :
                        cellPieces[0].color === 'yellow' ? 'bg-yellow-400' :
                        'bg-blue-500'
                      } ${selectedPiece === cellPieces[0].id ? 'ring-2 ring-white animate-bounce' : ''}`}
                      style={{
                        width: cellPieces.length > 1 ? '60%' : '75%',
                        height: cellPieces.length > 1 ? '60%' : '75%',
                      }}
                    ></div>
                    {cellPieces.length > 1 && (
                      <span className="absolute text-[8px] sm:text-[10px] font-bold text-white bg-black/50 rounded-full w-3 h-3 sm:w-4 sm:h-4 flex items-center justify-center">
                        {cellPieces.length}
                      </span>
                    )}
                  </div>
                )}

                {/* Valid move indicator */}
                {isValidTarget && cellPieces.length === 0 && (
                  <div className="w-2 h-2 sm:w-3 sm:h-3 bg-white/60 rounded-full animate-ping"></div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
