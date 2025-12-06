import React, { useState, useEffect, useCallback } from 'react';
import { Player, GameMode, WinState } from './types';
import Square from './components/Square';
import { RestartIcon, RobotIcon, UsersIcon, XIcon, OIcon } from './components/Icons';
import { getAiMove } from './services/geminiService';

const WINNING_COMBINATIONS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
  [0, 4, 8], [2, 4, 6]             // Diagonals
];

function App() {
  const [board, setBoard] = useState<(Player | null)[]>(Array(9).fill(null));
  const [currentPlayer, setCurrentPlayer] = useState<Player>(Player.X);
  const [gameMode, setGameMode] = useState<GameMode>(GameMode.PvP);
  const [winState, setWinState] = useState<WinState>({ winner: null, line: null });
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [score, setScore] = useState({ [Player.X]: 0, [Player.O]: 0, Draw: 0 });

  const checkWinner = useCallback((currentBoard: (Player | null)[]): WinState => {
    for (const line of WINNING_COMBINATIONS) {
      const [a, b, c] = line;
      if (currentBoard[a] && currentBoard[a] === currentBoard[b] && currentBoard[a] === currentBoard[c]) {
        return { winner: currentBoard[a], line };
      }
    }
    if (!currentBoard.includes(null)) {
      return { winner: 'Draw', line: null };
    }
    return { winner: null, line: null };
  }, []);

  const handleSquareClick = (index: number) => {
    // Prevent move if square occupied, game over, or AI is thinking
    if (board[index] || winState.winner || isAiThinking) return;

    // Check strict turn for PvAI mode (User is always X for simplicity in this version, could be expanded)
    if (gameMode === GameMode.PvAI && currentPlayer !== Player.X) return;

    makeMove(index, currentPlayer);
  };

  const makeMove = useCallback((index: number, player: Player) => {
    setBoard(prev => {
      const newBoard = [...prev];
      newBoard[index] = player;
      
      const result = checkWinner(newBoard);
      if (result.winner) {
        setWinState(result);
        if (result.winner === Player.X) setScore(s => ({ ...s, [Player.X]: s[Player.X] + 1 }));
        else if (result.winner === Player.O) setScore(s => ({ ...s, [Player.O]: s[Player.O] + 1 }));
        else setScore(s => ({ ...s, Draw: s.Draw + 1 }));
      } else {
        setCurrentPlayer(player === Player.X ? Player.O : Player.X);
      }
      return newBoard;
    });
  }, [checkWinner]);

  // AI Logic Effect
  useEffect(() => {
    if (gameMode === GameMode.PvAI && currentPlayer === Player.O && !winState.winner) {
      const performAiMove = async () => {
        setIsAiThinking(true);
        // Small delay for natural feel
        await new Promise(resolve => setTimeout(resolve, 600)); 
        
        try {
          const moveIndex = await getAiMove(board, Player.O);
          if (moveIndex !== -1) {
            makeMove(moveIndex, Player.O);
          }
        } catch (err) {
          console.error("AI move failed", err);
        } finally {
          setIsAiThinking(false);
        }
      };
      performAiMove();
    }
  }, [currentPlayer, gameMode, winState.winner, board, makeMove]);

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setCurrentPlayer(Player.X);
    setWinState({ winner: null, line: null });
    setIsAiThinking(false);
  };

  const toggleGameMode = () => {
    setGameMode(prev => prev === GameMode.PvP ? GameMode.PvAI : GameMode.PvP);
    resetGame();
    setScore({ [Player.X]: 0, [Player.O]: 0, Draw: 0 });
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gradient-to-br from-slate-900 to-slate-800">
      <div className="max-w-md w-full flex flex-col gap-6">
        
        {/* Header Section */}
        <div className="flex justify-between items-center bg-slate-800/50 p-4 rounded-2xl border border-slate-700 backdrop-blur-sm">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-indigo-500/20 rounded-lg">
                {gameMode === GameMode.PvAI ? <RobotIcon className="w-6 h-6 text-indigo-400" /> : <UsersIcon className="w-6 h-6 text-indigo-400" />}
             </div>
             <div>
                <h1 className="text-xl font-bold text-slate-100">Tic-Tac-Toe</h1>
                <p className="text-xs text-slate-400 font-medium tracking-wide uppercase">
                  {gameMode === GameMode.PvAI ? "vs Gemini AI" : "Local PvP"}
                </p>
             </div>
          </div>
          
          <button 
            onClick={toggleGameMode}
            className="text-xs font-semibold bg-slate-700 hover:bg-slate-600 text-slate-300 px-3 py-1.5 rounded-lg transition-colors border border-slate-600"
          >
            Switch Mode
          </button>
        </div>

        {/* Game Status / Score */}
        <div className="grid grid-cols-3 gap-3 text-center">
            <div className={`p-3 rounded-xl border ${currentPlayer === Player.X && !winState.winner ? 'bg-cyan-900/30 border-cyan-500/50' : 'bg-slate-800/50 border-slate-700'}`}>
                <span className="text-xs text-slate-400 block mb-1">Player X</span>
                <span className="text-xl font-bold text-cyan-400">{score[Player.X]}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-800/50 border border-slate-700">
                <span className="text-xs text-slate-400 block mb-1">Draws</span>
                <span className="text-xl font-bold text-slate-300">{score.Draw}</span>
            </div>
            <div className={`p-3 rounded-xl border ${currentPlayer === Player.O && !winState.winner ? 'bg-rose-900/30 border-rose-500/50' : 'bg-slate-800/50 border-slate-700'}`}>
                <span className="text-xs text-slate-400 block mb-1">{gameMode === GameMode.PvAI ? 'Gemini' : 'Player O'}</span>
                <span className="text-xl font-bold text-rose-400">{score[Player.O]}</span>
            </div>
        </div>

        {/* Game Board */}
        <div className="bg-slate-800/30 p-4 rounded-2xl border border-slate-700/50 shadow-xl">
          <div className="grid grid-cols-3 gap-3">
            {board.map((value, index) => (
              <Square
                key={index}
                value={value}
                onClick={() => handleSquareClick(index)}
                isWinningSquare={winState.line?.includes(index) ?? false}
                disabled={!!value || !!winState.winner || (gameMode === GameMode.PvAI && currentPlayer === Player.O)}
              />
            ))}
          </div>
        </div>

        {/* Footer Controls / Status Message */}
        <div className="flex flex-col items-center gap-4">
            <div className="h-8 flex items-center justify-center">
                {winState.winner ? (
                    <div className="flex items-center gap-2 px-4 py-2 bg-indigo-500 text-white rounded-full font-bold shadow-lg shadow-indigo-500/25 animate-bounce">
                        {winState.winner === 'Draw' ? (
                             <span>It's a Draw!</span>
                        ) : (
                             <>
                                {winState.winner === Player.X ? <XIcon className="w-5 h-5" /> : <OIcon className="w-5 h-5" />}
                                <span>Wins!</span>
                             </>
                        )}
                    </div>
                ) : (
                    <div className="flex items-center gap-2 text-slate-300 font-medium bg-slate-800/80 px-4 py-2 rounded-full border border-slate-700">
                        {isAiThinking ? (
                            <>
                                <div className="w-2 h-2 bg-rose-400 rounded-full animate-ping" />
                                <span className="text-rose-300">Gemini is thinking...</span>
                            </>
                        ) : (
                            <>
                                <span className="text-slate-400">Turn:</span>
                                <span className={`flex items-center gap-1 ${currentPlayer === Player.X ? 'text-cyan-400' : 'text-rose-400'}`}>
                                    {currentPlayer === Player.X ? <XIcon className="w-4 h-4" /> : <OIcon className="w-4 h-4" />}
                                    {currentPlayer}
                                </span>
                            </>
                        )}
                    </div>
                )}
            </div>

            <button
                onClick={resetGame}
                className="flex items-center gap-2 px-8 py-3 bg-slate-700 hover:bg-slate-600 active:bg-slate-800 text-white font-semibold rounded-xl transition-all w-full justify-center shadow-lg hover:shadow-xl border border-slate-600"
            >
                <RestartIcon className="w-5 h-5" />
                New Game
            </button>
        </div>

      </div>
    </div>
  );
}

export default App;
