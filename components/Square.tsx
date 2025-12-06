import React from 'react';
import { Player } from '../types';
import { XIcon, OIcon } from './Icons';

interface SquareProps {
  value: Player | null;
  onClick: () => void;
  isWinningSquare: boolean;
  disabled: boolean;
}

const Square: React.FC<SquareProps> = ({ value, onClick, isWinningSquare, disabled }) => {
  return (
    <button
      className={`
        relative flex h-24 w-24 sm:h-32 sm:w-32 items-center justify-center rounded-xl text-4xl sm:text-6xl shadow-md transition-all duration-200
        ${!value && !disabled ? 'hover:bg-slate-700 active:scale-95 cursor-pointer bg-slate-800' : ''}
        ${value ? 'cursor-default bg-slate-800' : 'bg-slate-800'}
        ${isWinningSquare ? 'ring-4 ring-indigo-500 ring-offset-2 ring-offset-slate-900 bg-indigo-900/20' : ''}
        ${disabled && !value ? 'cursor-not-allowed opacity-80' : ''}
      `}
      onClick={onClick}
      disabled={disabled}
      aria-label={value ? `Square occupied by ${value}` : "Empty square"}
    >
      <div
        className={`transition-all duration-300 transform ${
          value ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
        }`}
      >
        {value === Player.X && <XIcon className="h-16 w-16 sm:h-20 sm:w-20 text-cyan-400" />}
        {value === Player.O && <OIcon className="h-16 w-16 sm:h-20 sm:w-20 text-rose-400" />}
      </div>
    </button>
  );
};

export default Square;
