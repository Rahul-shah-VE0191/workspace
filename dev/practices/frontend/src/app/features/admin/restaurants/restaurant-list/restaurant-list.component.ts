import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Observable } from 'rxjs';
import { Router } from '@angular/router';
import { RestaurantService, Restaurant } from '../../../../core/services/restaurant.service';
import { environment } from '../../../../../environments/environment';

@Component({
  selector: 'app-restaurant-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './restaurant-list.component.html',
  styleUrl: './restaurant-list.component.scss'
})
export class RestaurantListComponent implements OnInit {
  restaurants: Restaurant[] = [];
  loading = false;
  showForm = false;
  restaurantForm!: FormGroup;
  isEditing = false;
  currentRestaurantId = '';

  constructor(
    private restaurantService: RestaurantService,
    private router: Router,
    private fb: FormBuilder
  ) {
    this.initForm();
  }

  ngOnInit(): void {
    this.loadRestaurants();
  }

  initForm(): void {
    this.restaurantForm = this.fb.group({
      name: ['', Validators.required],
      description: [''],
      address: this.fb.group({
        street: ['', Validators.required],
        city: ['', Validators.required],
        state: ['', Validators.required],
        postcode: ['', Validators.required],
        country: ['India', Validators.required]
      }),
      contactInfo: this.fb.group({
        phone: ['', Validators.required],
        email: ['', [Validators.required, Validators.email]]
      }),
      settings: this.fb.group({
        minOrderValue: [0],
        deliveryFee: [0],
        deliveryRadius: [5],
        taxRate: [5],
        taxInclusive: [false]
      }),
      isActive: [true]
    });
  }

  loadRestaurants(): void {
    this.loading = true;
    this.restaurantService.getAll().subscribe({
      next: (response) => {
        this.restaurants = response.data.restaurants || [];
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  openAddModal(): void {
    this.isEditing = false;
    this.currentRestaurantId = '';
    this.restaurantForm.reset({
      address: { country: 'India' },
      settings: { minOrderValue: 0, deliveryFee: 0, deliveryRadius: 5, taxRate: 5, taxInclusive: false },
      isActive: true
    });
    this.showForm = true;
  }

  editRestaurant(restaurant: Restaurant): void {
    this.isEditing = true;
    this.currentRestaurantId = restaurant._id;
    this.restaurantForm.patchValue(restaurant);
    this.router.navigate(['/admin/restaurants', restaurant._id]);
  }

  toggleForm(): void {
    this.router.navigate(['/admin/restaurants/new']);
  }

  closeModal(): void {
    this.showForm = false;
  }

  onSubmit(): void {
    if (this.restaurantForm.invalid) return;

    this.loading = true;
    const formData = this.restaurantForm.value;

    if (this.isEditing) {
      this.restaurantService.update(this.currentRestaurantId, formData).subscribe({
        next: () => {
          this.loadRestaurants();
          this.closeModal();
          this.loading = false;
        },
        error: () => this.loading = false
      });
    } else {
      this.restaurantService.create(formData).subscribe({
        next: () => {
          this.loadRestaurants();
          this.closeModal();
          this.loading = false;
        },
        error: () => this.loading = false
      });
    }
  }

  deleteRestaurant(id: string): void {
    if (confirm('Are you sure you want to delete this restaurant?')) {
      this.restaurantService.delete(id).subscribe({
        next: () => this.loadRestaurants()
      });
    }
  }

}
