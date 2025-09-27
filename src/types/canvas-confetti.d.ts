// src/types/canvas-confetti.d.ts

declare module "canvas-confetti" {
  interface ConfettiOptions {
    particleCount?: number;
    angle?: number;
    spread?: number;
    startVelocity?: number;
    origin?: { x?: number; y?: number };
    colors?: string[];
    [key: string]: any;
  }

  function confetti(options?: ConfettiOptions): void;

  export default confetti;
}
