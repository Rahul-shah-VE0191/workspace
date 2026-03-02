import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function pastDateValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
        const controlValue = control.value;
        if (!controlValue) return null; // don't validate empty
        const inputDate = new Date(controlValue);
        const now = new Date();
        return inputDate > now ? { dateNotInPast: true }: null;        
    };
}