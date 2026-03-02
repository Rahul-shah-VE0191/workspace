import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { UserService } from '../../../../core/services/user.service';

@Component({
  selector: 'app-staff-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './staff-form.component.html',
  styleUrl: './staff-form.component.scss'
})
export class StaffFormComponent implements OnInit {
  userForm!: FormGroup;
  loading = false;
  isEditMode = false;
  userId: string | null = null;
  roles = ['SUPER_ADMIN', 'RESTAURANT_ADMIN', 'STAFF', 'CUSTOMER'];

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private router: Router,
    private route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    this.initForm();

    this.route.params.subscribe(params => {
      if (params['id']) {
        this.isEditMode = true;
        this.userId = params['id'];
        this.loadUser(this.userId!);
      }
    });
  }

  initForm(): void {
    this.userForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: [''],
      password: [''], // Optional in edit
      role: ['STAFF', Validators.required],
      isActive: [true]
    });

    if (this.isEditMode) {
      this.userForm.get('password')?.clearValidators();
    } else {
      this.userForm.get('password')?.setValidators([Validators.required, Validators.minLength(6)]);
    }
    this.userForm.get('password')?.updateValueAndValidity();
  }

  loadUser(id: string): void {
    this.loading = true;
    this.userService.getUserById(id).subscribe({
      next: (res) => {
        const user = res.data.user;
        this.userForm.patchValue({
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.roles[0], // Simplified single role select
          isActive: user.isActive
        });
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  onSubmit(): void {
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    const formData = { ...this.userForm.value };

    // Transform single role to array
    formData.roles = [formData.role];
    delete formData.role;

    // Remove empty password if editing
    if (this.isEditMode && !formData.password) {
      delete formData.password;
    }

    if (this.isEditMode && this.userId) {
      this.userService.updateUser(this.userId, formData).subscribe({
        next: () => this.router.navigate(['/admin/staff']),
        error: () => this.loading = false
      });
    } else {
      this.userService.createUser(formData).subscribe({
        next: () => this.router.navigate(['/admin/staff']),
        error: () => this.loading = false
      });
    }
  }
}
