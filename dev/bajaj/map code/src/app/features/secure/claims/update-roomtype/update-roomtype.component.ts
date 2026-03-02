import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ClaimDetailsService } from '../../../../core/services/claim-details.service';
import { ClaimDetailsResponse } from '../../../../core/models/claimDetails/claimDetails-response';
import { AlertService } from '../../../../core/services/alert.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-update-roomtype',
  templateUrl: './update-roomtype.component.html',
  styleUrl: './update-roomtype.component.css'
})
export class UpdateRoomtypeComponent {
  roomForm!: FormGroup;
  @Input() claimData!: ClaimDetailsResponse;
  @Output() closeModal = new EventEmitter<void>();
  @Output() roomUpdated = new EventEmitter<void>();
  roomTariffList: any = []
  // Sample dropdown data


  constructor(private fb: FormBuilder,
    private alertService: AlertService,
    private activatedRoute: ActivatedRoute,
    private claimDetailService: ClaimDetailsService,) { }

  ngOnInit(): void {
    this.roomForm = this.fb.group({
      icdCode: [null, Validators.required]
    });
    this.claimData;
    const claimId = this.activatedRoute.snapshot.params['claimId'];
    this.claimDetailService.getRoomType(claimId
    ).subscribe({
      next: (res) => {
        this.roomTariffList = res.data;
        // You can use this data to populate the form if needed
      },
      error: (error) => {
        this.alertService.success(error, this.alertService.options);
      },
      complete: () => {
        console.log('Room type data fetch completed');
      }
    });

  }

  updateRoom(): void {
    if (this.roomForm.valid) {
      console.log('Room updated with:', this.roomForm.value);
      this.roomUpdated.emit(this.roomForm.value?.icdCode);
    } else {
      this.roomForm.markAllAsTouched();
    }
  }

  cancel(): void {
    this.roomForm.reset();
    this.closeModal.emit();
  }

  isInvalid(controlName: string): boolean {
    const control = this.roomForm.get(controlName);
    return !!(control && control.invalid && control.touched);
  }
}

