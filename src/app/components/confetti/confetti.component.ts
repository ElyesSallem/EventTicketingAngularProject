import { Component } from '@angular/core';

interface Piece {
  left: number;
  delay: number;
  duration: number;
  color: string;
  size: number;
  rotate: number;
  drift: number;
}

const COLORS = ['#0e6fff', '#5998ff', '#021d48', '#ffc94d', '#bcd7ff', '#ffffff'];

/**
 * CONFETTIS en CSS pur, sans librairie : 90 morceaux de position, couleur,
 * taille et durée aléatoires. Masqués si l'utilisateur réduit les animations.
 */
@Component({
  selector: 'app-confetti',
  standalone: true,
  template: `
    <div class="pointer-events-none fixed inset-0 z-[70] overflow-hidden" aria-hidden="true">
      @for (p of pieces; track $index) {
        <span
          class="confetti-piece"
          [style.left.%]="p.left"
          [style.width.px]="p.size"
          [style.height.px]="p.size * 0.45"
          [style.background]="p.color"
          [style.animation-delay.ms]="p.delay"
          [style.animation-duration.ms]="p.duration"
          [style.--r]="p.rotate + 'deg'"
          [style.--x]="p.drift + 'px'"
        ></span>
      }
    </div>
  `,
  styles: `
    .confetti-piece {
      position: absolute;
      top: -20px;
      border-radius: 2px;
      opacity: 0;
      animation-name: confetti-fall;
      animation-timing-function: cubic-bezier(0.25, 0.6, 0.4, 1);
      animation-fill-mode: forwards;
    }
    @keyframes confetti-fall {
      0% { opacity: 1; transform: translate3d(0, 0, 0) rotate(0); }
      85% { opacity: 1; }
      100% { opacity: 0; transform: translate3d(var(--x), 105vh, 0) rotate(var(--r)); }
    }
    @media (prefers-reduced-motion: reduce) {
      .confetti-piece { display: none; }
    }
  `
})
export class ConfettiComponent {
  readonly pieces: Piece[] = Array.from({ length: 90 }, () => ({
    left: Math.random() * 100,
    delay: Math.random() * 600,
    duration: 2200 + Math.random() * 1800,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    size: 8 + Math.random() * 8,
    rotate: 360 + Math.random() * 720,
    drift: (Math.random() - 0.5) * 240
  }));
}
