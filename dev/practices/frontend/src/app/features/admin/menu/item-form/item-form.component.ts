import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MenuService } from '../../../../core/services/menu.service';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-item-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './item-form.component.html',
  styleUrl: './item-form.component.scss'
})
export class ItemFormComponent implements OnInit {
  itemForm!: FormGroup;
  loading = false;
  isEditMode = false;
  itemId: string | null = null;
  restaurantId: string = '';
  categories: any[] = [];

  constructor(
    private fb: FormBuilder,
    private menuService: MenuService,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();
    this.restaurantId = user?.restaurantIds[0] || '';

    this.initForm();
    this.loadCategories();

    this.route.params.subscribe(params => {
      if (params['id']) {
        this.isEditMode = true;
        this.itemId = params['id'];
        this.loadItem(this.itemId!);
      }
    });
  }

  initForm(): void {
    this.itemForm = this.fb.group({
      name: ['', Validators.required],
      description: [''],
      price: [0, [Validators.required, Validators.min(0)]],
      categoryId: ['', Validators.required],
      isVeg: [true],
      spiceLevel: ['0'], // 0=None, 1=Mild, 2=Medium, 3=Hot
      isActive: [true],
      modifiers: this.fb.array([])
    });
  }

  get modifiers(): FormArray {
    return this.itemForm.get('modifiers') as FormArray;
  }

  addModifier(): void {
    const modifierGroup = this.fb.group({
      name: ['', Validators.required],
      minSelect: [0],
      maxSelect: [1],
      options: this.fb.array([])
    });
    this.addOption(modifierGroup.get('options') as FormArray);
    this.modifiers.push(modifierGroup);
  }

  removeModifier(index: number): void {
    this.modifiers.removeAt(index);
  }

  getOptions(modifierIndex: number): FormArray {
    return this.modifiers.at(modifierIndex).get('options') as FormArray;
  }

  addOption(optionsArray: FormArray): void {
    optionsArray.push(this.fb.group({
      name: ['', Validators.required],
      price: [0, Validators.min(0)]
    }));
  }

  removeOption(modifierIndex: number, optionIndex: number): void {
    this.getOptions(modifierIndex).removeAt(optionIndex);
  }

  loadCategories(): void {
    if (!this.restaurantId) return;
    this.menuService.getCategories(this.restaurantId).subscribe({
      next: (res) => {
        this.categories = res.data.categories || [];
      }
    });
  }

  loadItem(id: string): void {
    // In a real app we'd fetch the single item. 
    // For now, let's assume we can get it from the list or fetch it.
    // Since getItems returns a list, we might need a getById in service.
    // Let's assume getItems can filter by ID or we just fetch all and find.
    // Or better, update service to have getItemById.
    // For this MVP, I'll just use the list endpoint and find it, 
    // but ideally I should add getById to MenuService.
    this.loading = true;
    this.menuService.getItems(this.restaurantId).subscribe({
      next: (res) => {
        const item = res.data.items.find((i: any) => i._id === id);
        if (item) {
          this.itemForm.patchValue({
            name: item.name,
            description: item.description,
            price: item.price,
            categoryId: item.categoryId,
            isVeg: item.isVeg,
            spiceLevel: item.spiceLevel,
            isActive: item.isActive
          });
          // TODO: Patch modifiers (complex because of nested arrays)
        }
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  onSubmit(): void {
    if (this.itemForm.invalid) {
      this.itemForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    const formData = this.itemForm.value;

    if (this.isEditMode && this.itemId) {
      this.menuService.updateItem(this.restaurantId, this.itemId, formData).subscribe({
        next: () => this.router.navigate(['/admin/menu']),
        error: () => this.loading = false
      });
    } else {
      this.menuService.createItem(this.restaurantId, formData).subscribe({
        next: () => this.router.navigate(['/admin/menu']),
        error: () => this.loading = false
      });
    }
  }
}
