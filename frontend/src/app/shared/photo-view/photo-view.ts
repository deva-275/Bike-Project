import { Component, input, signal } from '@angular/core';

/**
 * Shows the real bike photo in a 3D frame. The photo tilts toward the cursor
 * (or the finger on touch screens), casts a soft floor shadow and floats gently.
 */
@Component({
  selector: 'app-photo-view',
  template: `
    <div class="pv" (pointermove)="move($event)" (pointerleave)="reset()">
      <div class="pv-tilt" [style.transform]="transform()">
        <div class="pv-float">
          <img [src]="src()" [alt]="alt()" draggable="false" />
        </div>
      </div>
      <div class="pv-floor"></div>
    </div>
  `,
  styles: [
    `
      .pv {
        position: relative; height: 100%; min-height: 320px; display: grid; place-items: center;
        perspective: 1100px; overflow: hidden; border-radius: 14px; cursor: grab; user-select: none;
        background:
          radial-gradient(circle at 50% 30%, #ffffff 0%, #e6fbf7 55%, #dbeafe 100%);
      }
      .pv-tilt {
        transform-style: preserve-3d; transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
        width: 88%; max-width: 760px; position: relative; z-index: 1;
      }
      .pv-float { animation: pv-float 6s ease-in-out infinite; }
      .pv-float img {
        display: block; width: auto; max-width: 100%; height: auto; max-height: 330px; margin: 0 auto; object-fit: contain;
        border-radius: 14px; filter: drop-shadow(0 26px 30px rgba(15, 23, 42, 0.28));
      }
      .pv-floor {
        position: absolute; left: 50%; bottom: 14%; width: 62%; height: 36px; transform: translateX(-50%);
        background: radial-gradient(ellipse at center, rgba(15, 23, 42, 0.35), transparent 70%);
        filter: blur(6px); z-index: 0;
      }
      @keyframes pv-float {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-10px); }
      }
      @media (prefers-reduced-motion: reduce) { .pv-float { animation: none; } }
    `
  ]
})
export class PhotoView {
  readonly src = input.required<string>();
  readonly alt = input<string>('');

  readonly transform = signal('');

  move(event: PointerEvent): void {
    const el = event.currentTarget as HTMLElement;
    const r = el.getBoundingClientRect();
    const x = (event.clientX - r.left) / r.width - 0.5;
    const y = (event.clientY - r.top) / r.height - 0.5;
    this.transform.set(`rotateY(${x * 34}deg) rotateX(${-y * 20}deg)`);
  }

  reset(): void {
    this.transform.set('');
  }
}
