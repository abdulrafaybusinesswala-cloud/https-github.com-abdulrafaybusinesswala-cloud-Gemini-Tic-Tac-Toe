export enum Player {
  X = 'X',
  O = 'O'
}

export enum GameMode {
  PvP = 'PvP', // Player vs Player
  PvAI = 'PvAI' // Player vs AI
}

export interface WinState {
  winner: Player | 'Draw' | null;
  line: number[] | null;
}

export interface BoardState {
  squares: (Player | null)[];
}
