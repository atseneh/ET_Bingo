//GameModals.tsx

"use client";

export default function GameModals({
  gameOver,
  resetGame,
  audioError
}: {
  gameOver: boolean;
  resetGame: () => void;
  audioError: string | null;
}) {
  return (
    <>
      {gameOver && (
        <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50">
          <div className="bg-white text-black p-8 rounded-lg text-center max-w-md">
            <h2 className="text-3xl font-bold mb-4">Game Over!</h2>
            <p className="text-xl mb-6">All 75 numbers have been called.</p>
            <button
              onClick={resetGame}
              className="bg-[#f50057] text-white px-6 py-2 font-semibold rounded"
            >
              New Game
            </button>
          </div>
        </div>
      )}

      {audioError && (
        <div className="fixed bottom-4 left-4 bg-red-600 text-white px-4 py-2 rounded-md flex items-center gap-2">
          <span>⚠️</span>
          <span>{audioError}</span>
        </div>
      )}
    </>
  );
}