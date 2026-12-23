import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { Bike, bikeCost, bikeProfit } from '../../core/models';

@Component({
  selector: 'app-bike-list',
  imports: [FormsModule, RouterLink, CurrencyPipe, DatePipe],
  templateUrl: './bike-list.html'
})
export class BikeListPage implements OnInit {
  private readonly api = inject(ApiService);

  from = '';
  to = '';
  dateBy: 'purchase' | 'sale' = 'purchase';
  status: 'InStock' | 'Sold' | '' = '';
  search = '';

  readonly bikes = signal<Bike[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');

  /** Totals for whatever is shown in the table. */
  readonly totals = computed(() => {
    const list = this.bikes();
    const sold = list.filter((b) => b.sale);
    return {
      count: list.length,
      soldCount: sold.length,
      invested: list.reduce((sum, b) => sum + bikeCost(b), 0),
      revenue: sold.reduce((sum, b) => sum + (b.sale?.salePrice ?? 0), 0),
      profit: sold.reduce((sum, b) => sum + (bikeProfit(b) ?? 0), 0)
    };
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.api
      .listBikes({
        from: this.from || undefined,
        to: this.to || undefined,
        dateBy: this.dateBy,
        status: this.status,
        search: this.search.trim() || undefined
      })
      .subscribe({
        next: (list) => {
          this.bikes.set(list);
          this.loading.set(false);
        },
        error: () => {
          this.error.set('Could not load bikes.');
          this.loading.set(false);
        }
      });
  }

  clearFilters(): void {
    this.from = '';
    this.to = '';
    this.dateBy = 'purchase';
    this.status = '';
    this.search = '';
    this.load();
  }

  photo(b: Bike): string | null {
    return b.imageId ? this.api.imageUrl(b.imageId) : null;
  }

  cost(b: Bike): number {
    return bikeCost(b);
  }

  profit(b: Bike): number | null {
    return bikeProfit(b);
  }

  remove(b: Bike): void {
    if (!confirm(`Delete "${b.title}"? This cannot be undone.`)) return;
    this.api.deleteBike(b.id).subscribe({
      next: () => this.bikes.update((list) => list.filter((x) => x.id !== b.id)),
      error: () => this.error.set('Could not delete the bike.')
    });
  }
}
