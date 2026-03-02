import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import {APP_CONSTANT} from "../core/constants/app-contants";

export function payorCodeValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
        const userType: string | null = localStorage.getItem(APP_CONSTANT.USER_TYPE);
        if(userType == 'INSURANCE') return null; // don't validate empty
        const controlValue = control.value;
        return (controlValue == '') ? { required: true }: null;       
    };
}