import { GoogleGenAI, Type } from "@google/genai";
import { Player } from "../types";

// Initialize the API client
// Note: In a production environment, ensure process.env.API_KEY is defined.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

const MODEL_NAME = "gemini-2.5-flash";

/**
 * Requests the next move from the Gemini AI model.
 */
export const getAiMove = async (
  board: (Player | null)[], 
  aiPlayer: Player
): Promise<number> => {
  try {
    const prompt = `
      You are an expert Tic-Tac-Toe player playing as ${aiPlayer}.
      The board is a 3x3 grid represented by an array of length 9.
      Indices:
      0 1 2
      3 4 5
      6 7 8
      
      Current board state (null means empty):
      ${JSON.stringify(board)}
      
      Analyze the board and choose the absolute best move to win or draw. 
      Return the index (0-8) of your move.
    `;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            moveIndex: {
              type: Type.INTEGER,
              description: "The index (0-8) of the selected move.",
            },
            reasoning: {
              type: Type.STRING,
              description: "Short reason for the move."
            }
          },
          required: ["moveIndex"],
        },
        temperature: 0.1, // Low temperature for deterministic/optimal play
      },
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("No response from AI");

    const result = JSON.parse(jsonText);
    
    // Validate the move
    const move = result.moveIndex;
    if (typeof move === 'number' && move >= 0 && move <= 8 && board[move] === null) {
      return move;
    }

    // Fallback if AI returns invalid move (occupied or out of bounds)
    // Find first empty spot
    const emptyIndex = board.findIndex((cell) => cell === null);
    return emptyIndex;

  } catch (error) {
    console.error("Error getting AI move:", error);
    // Fallback to random empty spot on error
    const emptyIndices = board.map((val, idx) => val === null ? idx : null).filter((val) => val !== null) as number[];
    if (emptyIndices.length > 0) {
      const randomMove = emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
      return randomMove;
    }
    return -1;
  }
};
