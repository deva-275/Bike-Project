import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { PublicBike } from '../../core/models';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-catalog',
  imports: [CurrencyPipe],
  templateUrl: './catalog.html'
})
export class CatalogPage implements OnInit {
  private readonly api = inject(ApiService);

  readonly shop = environment;
  readonly bikes = signal<PublicBike[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');

  ngOnInit(): void {
    this.api.publicBikes().subscribe({
      next: (list) => {
        this.bikes.set(list);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not load bikes right now. Please try again later.');
        this.loading.set(false);
      }
    });
  }

  photo(b: PublicBike): string | null {
    return b.imageUrl ? this.api.publicImageUrl(b.imageUrl) : null;
  }

  meta(b: PublicBike): string {
    return [b.model, b.color].filter((x) => !!x).join(' · ');
  }
}
