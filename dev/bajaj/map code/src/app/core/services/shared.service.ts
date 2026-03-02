import { Injectable } from "@angular/core";
import { AbstractControl, ValidationErrors, ValidatorFn } from "@angular/forms";

@Injectable({
  providedIn: 'root'
})
export class SharedService {
  constructor() { }

  roundAmount(value: number): number {
    if (value == null) return 0;
    return Math.floor(value);
  }

  calculateDiscount(amount: number, discountPercent: number): number {   
   const discount = (amount * discountPercent) / 100;
 return Math.round(discount * 100) / 100;
}

  toBoolean(value: any): boolean {
    if (typeof value === 'boolean') {
      return value; // already boolean
    }

    if (typeof value === 'string') {
      const str = value.toLowerCase().trim();
      if (str === 'true') return true;
      if (str === 'false') return false;
      return !!str; // non-empty string = true
    }
    return !!value; // fallback (numbers, objects etc.)
  }

  atLeastOneValid(): ValidatorFn {
    return (group: AbstractControl): ValidationErrors | null => {
      const controls = (group as any).controls;
      if (!controls) return null;

      const anyValid = Object.values(controls).some(
        (control: any) =>
          control.value !== null &&
          control.value !== '' &&
          control.valid
      );

      return anyValid ? null : { atLeastOneRequired: true };
    };
  }

dateRangeValidator(group: AbstractControl): ValidationErrors | null {
  const admissionDate = group.get('dateOfAdmission')?.value;
  const dischargeDate = group.get('dateOfDischarge')?.value;
  const deathDate = group.get('dateOfDeath')?.value;
  const dob = group.get('dateOfBirth')?.value;


  // Normalize all dates
  const admission = admissionDate instanceof Date ? admissionDate : new Date(admissionDate);
  const discharge = dischargeDate ? (dischargeDate instanceof Date ? dischargeDate : new Date(dischargeDate)) : null;
  const death = deathDate ? (deathDate instanceof Date ? deathDate : new Date(deathDate)) : null;
  const dateOfBirth = dob ? (dob instanceof Date ? dob : new Date(dob)) : null;

  const admissionMid = new Date(admission.setHours(0, 0, 0, 0));
  const dischargeMid = discharge ? new Date(discharge.setHours(0, 0, 0, 0)) : null;
  const deathMid = death ? new Date(death.setHours(0, 0, 0, 0)) : null;
  const dobMid = dateOfBirth ? new Date(dateOfBirth.setHours(0, 0, 0, 0)) : null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const errors: any = {};

  // Discharge cannot be before admission
  if (dischargeMid && dischargeMid < admissionMid) {
    errors.dateRangeInvalid = true;
  }

  // Death cannot be before admission
  if (deathMid && deathMid < admissionMid) {
    errors.deathBeforeAdmission = true;
  }

  // DOB cannot be in the future
  if (dobMid && dobMid > today) {
    errors.dateOfBirthInFuture = true;
  }

  // Death must be after DOB
  if (dobMid && deathMid && deathMid <= dobMid) {
    errors.deathBeforeBirth = true;
  }

  return Object.keys(errors).length ? errors : null;
}


dateRangeValidatorControl(group: AbstractControl): ValidationErrors | null {
  const admissionDate = group.get('dateOfAdmission')?.value;
  const dischargeDate = group.get('dateOfDischarge')?.value;

  if (!admissionDate || !dischargeDate) {
    return null;
  }

  const admission = new Date(admissionDate);
  const discharge = new Date(dischargeDate);

  // Normalize to date only (ignore time)
  admission.setHours(0, 0, 0, 0);
  discharge.setHours(0, 0, 0, 0);

  // Validation rule
  return discharge < admission ? { dateRangeInvalid: true } : null;
}

}
