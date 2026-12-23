import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map, of, switchMap } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { Bike, BikeRequest, bikeCost } from '../../core/models';

function todayIso(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

@Component({
  selector: 'app-bike-form',
  imports: [ReactiveFormsModule, RouterLink, CurrencyPipe, DatePipe],
  templateUrl: './bike-form.html'
})
export class BikeFormPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly bike = signal<Bike | null>(null);
  readonly editingId = signal<string | null>(null);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly imagePreview = signal<string | null>(null);

  private selectedFile: File | null = null;

  readonly form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(200)]],
    model: ['', [Validators.maxLength(200)]],
    color: [''],
    description: ['', [Validators.maxLength(2000)]],
    purchaseDate: [todayIso(), Validators.required],
    boughtFrom: [''],
    purchasePrice: [0, [Validators.required, Validators.min(0)]],
    extraCost: [0, [Validators.min(0)]],
    askingPrice: [0, [Validators.min(0)]]
  });

  readonly sellForm = this.fb.nonNullable.group({
    saleDate: [todayIso(), Validators.required],
    salePrice: [0, [Validators.required, Validators.min(0)]],
    customerName: ['', [Validators.required, Validators.maxLength(200)]],
    customerPhone: [''],
    customerAddress: ['']
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;

    this.editingId.set(id);
    this.api.getBike(id).subscribe({
      next: (b) => this.fill(b),
      error: () => this.error.set('Bike not found.')
    });
  }

  totalCost(): number {
    const v = this.form.getRawValue();
    return (v.purchasePrice || 0) + (v.extraCost || 0);
  }

  /** Profit if the bike sells for the price typed in the sale form. */
  expectedProfit(): number {
    return (this.sellForm.getRawValue().salePrice || 0) - this.totalCost();
  }

  currentPhoto(): string | null {
    const b = this.bike();
    return b?.imageId ? this.api.imageUrl(b.imageId) : null;
  }

  profitOf(b: Bike): number {
    return (b.sale?.salePrice ?? 0) - bikeCost(b);
  }

  onFile(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    this.selectedFile = file;
    this.imagePreview.set(URL.createObjectURL(file));
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.error.set('');

    const body: BikeRequest = this.form.getRawValue();
    const id = this.editingId();
    const save$ = id ? this.api.updateBike(id, body) : this.api.createBike(body);

    save$
      .pipe(
        switchMap((bike) =>
          this.selectedFile
            ? this.api.uploadImage(bike.id, this.selectedFile).pipe(map(() => bike))
            : of(bike)
        )
      )
      .subscribe({
        next: () => this.router.navigateByUrl('/admin/bikes'),
        error: (e) => {
          this.saving.set(false);
          this.error.set(typeof e?.error === 'string' ? e.error : 'Could not save. Check the fields and try again.');
        }
      });
  }

  sell(): void {
    const id = this.editingId();
    if (!id) return;
    if (this.sellForm.invalid) {
      this.sellForm.markAllAsTouched();
      return;
    }

    this.api.sellBike(id, this.sellForm.getRawValue()).subscribe({
      next: (b) => {
        this.bike.set(b);
        this.error.set('');
      },
      error: () => this.error.set('Could not record the sale.')
    });
  }

  undoSale(): void {
    const id = this.editingId();
    if (!id || !confirm('Undo this sale and mark the bike as in stock again?')) return;

    this.api.undoSale(id).subscribe({
      next: (b) => this.bike.set(b),
      error: () => this.error.set('Could not undo the sale.')
    });
  }

  private fill(b: Bike): void {
    this.bike.set(b);
    this.form.patchValue({
      title: b.title,
      model: b.model,
      color: b.color,
      description: b.description,
      purchaseDate: b.purchaseDate.substring(0, 10),
      boughtFrom: b.boughtFrom,
      purchasePrice: b.purchasePrice,
      extraCost: b.extraCost,
      askingPrice: b.askingPrice
    });
  }
}
