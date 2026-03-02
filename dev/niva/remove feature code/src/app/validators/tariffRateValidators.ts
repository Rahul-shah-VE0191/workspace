import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function tariffRateValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
        const unitAmount = control.get('unitAmount')?.value;
        const tariffRate = control.get('tariffRate')?.value;
        return tariffRate > unitAmount ? { 'tariffRateInvalid': true } : null;
    };
}