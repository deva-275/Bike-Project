import { Component, inject } from '@angular/core';
import { CATALOG, CatalogBike } from '../../core/catalog-data';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-catalog',
  templateUrl: './catalog.html'
})
export class CatalogPage {
  readonly shop = environment;
  readonly bikes: CatalogBike[] = CATALOG;

  /** Tilt the card toward the mouse for a 3D feel. */
  tilt(event: MouseEvent, el: HTMLElement): void {
    const r = el.getBoundingClientRect();
    const x = (event.clientX - r.left) / r.width - 0.5;
    const y = (event.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(900px) rotateY(${x * 14}deg) rotateX(${-y * 10}deg) translateY(-4px)`;
  }

  resetTilt(el: HTMLElement): void {
    el.style.transform = '';
  }
}
