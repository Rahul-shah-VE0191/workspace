import { Component, OnDestroy, OnInit } from '@angular/core';
import { on } from 'node:events';
import { ProductsService } from '../../services/products.service';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { BehaviorSubject, debounceTime, distinctUntilChanged, Subject, takeUntil, tap } from 'rxjs';
export interface Foodbank {
  id: string;
  name: string;
  address: string;
  postcode: string;
  phone: string | null;
  network: string;
  email?: string;
  homepage: string;
  shopping_list: string;
  lat_lng: string;
  image?: string;
  needs?: string;
}
@Component({
  selector: 'app-custom-pagination',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './custom-pagination.component.html',
  styleUrl: './custom-pagination.component.css'
})
export class CustomPaginationComponent implements OnInit, OnDestroy {
  foodbanks: Foodbank[] = [];
  totalItems = 0;
  currentPage = 1;
  pageSize = 5;
  totalPages = 0;
  
  searchControl = new FormControl('');
  pageSizeControl = new FormControl(5);
  loading$ = new BehaviorSubject<boolean>(false);
  
  private destroy$ = new Subject<void>();
  private searchSubject$ = new Subject<string>();

  selectedFoodbank: Foodbank | null = null;

  constructor(private productsService: ProductsService) {}

  ngOnInit(): void {
    this.loadFoodbanks();

    // Search with debounce
    this.searchControl.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe((searchTerm:any) => {
      this.currentPage = 1;
      this.loadFoodbanks(searchTerm);
    });

    // Page size changes
    this.pageSizeControl.valueChanges.pipe(
      takeUntil(this.destroy$)
    ).subscribe(size => {
      this.pageSize = +size!;
      this.currentPage = 1;
      this.loadFoodbanks(this.searchControl.value || '');
    });
  }

  loadFoodbanks(searchTerm?: string): void {
    this.loading$.next(true);
    
    this.productsService.getFoods(this.currentPage, this.pageSize, searchTerm || '')
      .pipe(
        takeUntil(this.destroy$),
        tap(() => this.loading$.next(false))
      )
      .subscribe({
        next: (response: any) => {
          this.foodbanks = response.data;
          this.totalItems = response.total;
          this.totalPages = response.last_page;
          this.currentPage = response.current_page;
        },
        error: (error) => {
          console.error('Error loading foodbanks:', error);
          this.loading$.next(false);
        }
      });
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadFoodbanks(this.searchControl.value || '');
  }

  get startItem(): number {
    return (this.currentPage - 1) * this.pageSize + 1;
  }

  get endItem(): number {
    const end = this.currentPage * this.pageSize;
    return Math.min(end, this.totalItems);
  }

  openModal(foodbank: Foodbank): void {
    this.selectedFoodbank = foodbank;
  }

  closeModal(): void {
    this.selectedFoodbank = null;
  }

  // Add this method to foodbanks.component.ts
getPageNumbers(): number[] {
  const pages: number[] = [];
  const maxVisiblePages = 5;
  let startPage = Math.max(1, this.currentPage - Math.floor(maxVisiblePages / 2));
  let endPage = Math.min(this.totalPages, startPage + maxVisiblePages - 1);

  if (endPage - startPage + 1 < maxVisiblePages) {
    startPage = Math.max(1, endPage - maxVisiblePages + 1);
  }

  for (let i = startPage; i <= endPage; i++) {
    pages.push(i);
  }
  return pages;
}


  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}