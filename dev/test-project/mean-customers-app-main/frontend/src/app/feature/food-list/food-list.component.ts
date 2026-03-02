import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ProductsService } from '../../services/products.service';

interface Foodbank {
  id: string;
  name: string;
  slug: string;
  phone: string;
  secondary_phone: string | null;
  email: string;
  address: string;
  postcode: string;
  closed: boolean;
  country: string;
  network: string;
  urls: {
    homepage: string;
    shopping_list: string;
  };
  charity: {
    registration_id: string | null;
    register_url: string | null;
  };
  politics: {
    parliamentary_constituency: string | null;
    mp: string | null;
    mp_party: string | null;
    ward: string;
    district: string;
  } | null;
  created?: any;
}
@Component({
  selector: 'app-food-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './food-list.component.html',
  styleUrl: './food-list.component.css'
})
export class FoodListComponent implements OnInit {
  foodbanks: Foodbank[] = [];
  filteredFoodbanks: Foodbank[] = [];
  foodbankDetails: any;
  searchTerm: string = '';
  constructor(private productsService: ProductsService){

  }

  ngOnInit() {
    this.getdirectAPICall();
    
  }

   getdirectAPICall(){
    this.productsService.getDirectApiCall().subscribe({
      next: (data) => {      
         this.foodbanks  = data;

      },
      error: (error) => {
        console.error(error);
      },
      complete: () => {
      this.filteredFoodbanks = this.foodbanks;
      }
    });
  }

  filterFoodbanks() {
    const term = this.searchTerm.toLowerCase();
    this.filteredFoodbanks = this.foodbanks.filter(bank =>
      bank.name.toLowerCase().includes(term) ||
      bank.postcode.toLowerCase().includes(term) ||
      bank?.politics?.district.toLowerCase().includes(term) ||
      bank.address.toLowerCase().includes(term)
    );
  }

  openModal(bank: Foodbank) {  
    debugger 
    this.foodbankDetails = bank;
  }

  getYear(dateString?: string): string {
    if (!dateString) return '';
    return new Date(dateString).getFullYear().toString();
  }

  closeModal() {
    this.foodbankDetails = null;
  }

}
