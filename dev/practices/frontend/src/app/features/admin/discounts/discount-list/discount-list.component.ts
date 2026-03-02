import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DiscountService, Discount } from '../../../../core/services/discount.service';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-discount-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './discount-list.component.html',
  styleUrl: './discount-list.component.scss'
})
export class DiscountListComponent implements OnInit {
  discounts: Discount[] = [];
  loading = false;
  showForm = false;
  discountForm!: FormGroup;
  isEditing = false;
  currentDiscountId = '';
  restaurantId = '';

  constructor(
    private discountService: DiscountService,
    private authService: AuthService,
    private fb: FormBuilder
  ) {
    this.initForm();
  }

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();
    this.restaurantId = user?.restaurantIds[0] || '';
    if (this.restaurantId) {
      this.loadDiscounts();
    }
  }

  initForm(): void {
    this.discountForm = this.fb.group({
      code: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', Validators.required],
      type: ['percentage', Validators.required],
      value: [0, [Validators.required, Validators.min(0)]],
      active: [true],
      minOrderValue: [0],
      maxUses: [100]
    });
  }

  loadDiscounts(): void {
    this.loading = true;
    this.discountService.getAll(this.restaurantId).subscribe({
      next: (response) => {
        this.discounts = response.data.discounts || [];
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  openAddModal(): void {
    this.isEditing = false;
    this.currentDiscountId = '';
    this.discountForm.reset({
      type: 'percentage',
      active: true,
      minOrderValue: 0,
      maxUses: 100
    });
    this.showForm = true;
  }

  openEditModal(discount: Discount): void {
    this.isEditing = true;
    this.currentDiscountId = discount._id;
    this.discountForm.patchValue({
      code: discount.code,
      description: discount.description,
      type: discount.type,
      value: discount.value,
      active: discount.active,
      minOrderValue: discount.rules.minOrderValue,
      maxUses: discount.rules.maxUses
    });
    this.showForm = true;
  }

  closeModal(): void {
    this.showForm = false;
  }

  onSubmit(): void {
    if (this.discountForm.invalid) return;

    this.loading = true;
    const formValue = this.discountForm.value;

    const discountData: any = {
      code: formValue.code,
      description: formValue.description,
      type: formValue.type,
      value: formValue.value,
      active: formValue.active,
      rules: {
        minOrderValue: formValue.minOrderValue,
        maxUses: formValue.maxUses
      },
      restaurantIds: [this.restaurantId]
    };

    if (this.isEditing) {
      this.discountService.update(this.currentDiscountId, discountData).subscribe({
        next: () => {
          this.loadDiscounts();
          this.closeModal();
          this.loading = false;
        },
        error: () => this.loading = false
      });
    } else {
      this.discountService.create(discountData).subscribe({
        next: () => {
          this.loadDiscounts();
          this.closeModal();
          this.loading = false;
        },
        error: () => this.loading = false
      });
    }
  }

  deleteDiscount(id: string): void {
    if (confirm('Are you sure you want to delete this discount?')) {
      this.discountService.delete(id).subscribe({
        next: () => this.loadDiscounts()
      });
    }
  }

  getTypeIcon(type: string): string {
    const icons: any = {
      'percentage': '💯',
      'fixed': '💰',
      'free_delivery': '🚚',
      'bogo': '🎁'
    };
    return icons[type] || '🎟️';
  }

  getUsagePercent(discount: Discount): number {
    if (!discount.rules?.maxUses) return 0;
    return (discount.usageCount / discount.rules.maxUses) * 100;
  }
}
