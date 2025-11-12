// components/ShuffleAnimation.tsx
"use client";
import { useRef, useEffect } from "react";

/* eslint-disable no-unused-vars, @typescript-eslint/no-unused-vars */
export default function ShuffleAnimation({
  isShuffling,
  setIsShuffling,
  playEffectSound,
}: {
  isShuffling: boolean;
  setIsShuffling: (val: boolean) => void;
  playEffectSound: (effect: string) => Promise<void>;
}) {
  const animationRef = useRef<number | null>(null);
  const bounceContainerRef = useRef<HTMLDivElement>(null);
  const ballsRef = useRef<HTMLDivElement[]>([]);
  const shuffleTimeouts = useRef<NodeJS.Timeout[]>([]);

  const createBalls = () => {
    const container = bounceContainerRef.current;
    if (!container) return;

    container.innerHTML = "";
    ballsRef.current = [];

    for (let i = 1; i <= 75; i++) {
      const ball = document.createElement("div");
      ball.className = "bounce-ball";
      ball.textContent = i.toString();
      setRandomPosition(ball);
      container.appendChild(ball);
      ballsRef.current.push(ball);
    }
  };

  const setRandomPosition = (ball: HTMLDivElement) => {
    const container = bounceContainerRef.current;
    if (!container) return;

    const width = container.offsetWidth;
    const height = container.offsetHeight;
    ball.style.left = `${Math.random() * (width - 80)}px`;
    ball.style.top = `${Math.random() * (height - 80)}px`;
  };

  const shuffleLoop = () => {
    ballsRef.current.forEach(setRandomPosition);
    animationRef.current = requestAnimationFrame(shuffleLoop);
  };

  const explodeAndFade = () => {
    const container = bounceContainerRef.current;
    if (!container) return;

    ballsRef.current.forEach(ball => {
      const dot = document.createElement("div");
      dot.className = "dot";
      dot.style.left = `${parseFloat(ball.style.left) + 35}px`;
      dot.style.top = `${parseFloat(ball.style.top) + 35}px`;
      container.appendChild(dot);

      shuffleTimeouts.current.push(
        setTimeout(() => {
          ball.remove();
          dot.remove();
        }, 1000)
      );
    });
  };

  const collapseContainer = () => {
    const container = bounceContainerRef.current;
    if (!container) return;

    container.classList.add("animate-out");

    shuffleTimeouts.current.push(
      setTimeout(() => {
        container.style.display = "none";
        container.classList.remove("animate-out");
        setIsShuffling(false);
      }, 1000)
    );
  };

  const runAnimation = async () => {
    const container = bounceContainerRef.current;
    if (!container) return;

    container.style.display = "block";
    await playEffectSound("shuffle");

    shuffleTimeouts.current.push(
      setTimeout(() => {
        createBalls();
        shuffleLoop();
      }, 500)
    );

    shuffleTimeouts.current.push(
      setTimeout(() => {
        if (animationRef.current) {
          cancelAnimationFrame(animationRef.current);
        }
        explodeAndFade();
        collapseContainer();
      }, 3000)
    );
  };

  useEffect(() => {
    if (isShuffling) {
      runAnimation();
    }
  }, [isShuffling]);

  useEffect(() => {
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      shuffleTimeouts.current.forEach(timeout => clearTimeout(timeout));
    };
  }, []);

  return (
    <>
      <div ref={bounceContainerRef} id="bounceContainer" />
      <style jsx global>{`
        #bounceContainer {
          position: fixed;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 600px;
          height: 600px;
          background: rgba(255, 255, 255, 0.2);
          backdrop-filter: blur(10px);
          border-radius: 50%;
          box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
          transition: opacity 1s ease, transform 1s ease;
          overflow: hidden;
          z-index: 9999;
          display: none;
        }

        #bounceContainer.animate-out {
          transform: translate(-50%, -50%) scale(5);
          opacity: 0;
        }

        .bounce-ball {
          position: absolute;
          width: 80px;
          height: 80px;
          border-radius: 50%;
          background: #f0f0f0;
          font-weight: bold;
          font-size: 18px;
          color: #333;
          display: flex;
          justify-content: center;
          align-items: center;
          box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
          cursor: pointer;
        }

        .dot {
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: #f0f0f0;
          opacity: 1;
          transition: opacity 0.5s ease, transform 0.5s ease;
          position: absolute;
        }
      `}</style>
    </>
  );
}
