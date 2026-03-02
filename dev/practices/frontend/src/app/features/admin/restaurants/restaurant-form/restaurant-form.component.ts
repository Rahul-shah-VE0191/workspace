import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { RestaurantService, Restaurant } from '../../../../core/services/restaurant.service';

@Component({
  selector: 'app-restaurant-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './restaurant-form.component.html',
  styleUrl: './restaurant-form.component.scss'
})
export class RestaurantFormComponent implements OnInit {
  restaurantForm!: FormGroup;
  loading = false;
  isEditMode = false;
  restaurantId: string | null = null;
  daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  constructor(
    private fb: FormBuilder,
    private restaurantService: RestaurantService,
    private router: Router,
    private route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    this.initForm();

    this.route.params.subscribe(params => {
      if (params['id']) {
        this.isEditMode = true;
        this.restaurantId = params['id'];
        this.loadRestaurant(this.restaurantId!);
      }
    });
  }

  initForm(): void {
    this.restaurantForm = this.fb.group({
      name: ['', [Validators.required]],
      description: [''],
      isActive: [true],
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
        taxRate: [5, [Validators.required, Validators.min(0)]],
        taxInclusive: [false],
        deliveryFee: [0, [Validators.required, Validators.min(0)]],
        minOrderValue: [0, [Validators.required, Validators.min(0)]],
        deliveryRadius: [5, [Validators.required, Validators.min(0)]]
      }),
       geo: this.fb.group({
        lat: [58.6139, [
    Validators.required,
    Validators.min(-90),
    Validators.max(90)
  ]],
  lng:[ 17.2090, [
    Validators.required,
    Validators.min(-180),
    Validators.max(180)
  ]]
       }),
      businessHours: this.fb.array([])
    });

    // Initialize business hours
    this.daysOfWeek.forEach(day => {
      this.businessHours.push(this.createBusinessHourGroup(day));
    });
  }

  createBusinessHourGroup(day: string): FormGroup {
    return this.fb.group({
      day: [day],
      isOpen: [true],
      openTime: ['09:00'],
      closeTime: ['22:00']
    });
  }

  get businessHours(): FormArray {
    return this.restaurantForm.get('businessHours') as FormArray;
  }

  loadRestaurant(id: string): void {
    this.loading = true;
    this.restaurantService.getById(id).subscribe({
      next: (response) => {
        const data = response.data.restaurant;
        // Patch simple fields
        this.restaurantForm.patchValue({
          name: data.name,
          description: data.description,
          isActive: data.isActive,
          address: data.address,
          contactInfo: data.contactInfo,
          settings: data.settings
        });

        // Patch business hours if they exist, otherwise keep defaults
        if (data.businessHours && data.businessHours.length > 0) {
          // Map incoming hours to form array
          // This is a simplification; in a real app we'd match days carefully
          data.businessHours.forEach((hour: any, index: number) => {
            if (this.businessHours.at(index)) {
              this.businessHours.at(index).patchValue(hour);
            }
          });
        }

        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  onSubmit(): void {
    if (this.restaurantForm.invalid) {
      this.restaurantForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    const formData = this.restaurantForm.value;

    if (this.isEditMode && this.restaurantId) {
      this.restaurantService.update(this.restaurantId, formData).subscribe({
        next: () => {
          this.router.navigate(['/admin/restaurants']);
        },
        error: () => this.loading = false
      });
    } else {
      this.restaurantService.create(formData).subscribe({
        next: () => {
          this.router.navigate(['/admin/restaurants']);
        },
        error: () => this.loading = false
      });
    }
  }
}
