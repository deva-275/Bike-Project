import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CATALOG } from '../../core/catalog-data';
import { PhotoView } from '../../shared/photo-view/photo-view';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-bike-detail',
  imports: [RouterLink, PhotoView],
  templateUrl: './bike-detail.html'
})
export class BikeDetailPage {
  private readonly route = inject(ActivatedRoute);

  readonly shop = environment;
  readonly id = this.route.snapshot.paramMap.get('id') ?? '';
  readonly bike = computed(() => CATALOG.find((b) => b.id === this.id) ?? null);
  readonly others = CATALOG.filter((b) => b.id !== this.id);
}
