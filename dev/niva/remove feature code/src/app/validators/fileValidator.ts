import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import {APP_CONSTANT} from "../core/constants/app-contants";

export function fileValidator(): ValidatorFn {
    const fileSize: number = APP_CONSTANT.DEFAULT_FILE_UPLOAD_SIZE_MB * 1024 * 1024;
    const suffixes: string[] = APP_CONSTANT.DOCUMENT_MASTER_EXTENSIONS;
    return (control: AbstractControl): ValidationErrors | null => {
        const files: File[] = control.value;
        if (!files || files.length === 0) return { required: true };
        
        if (files.some(f => f.size > fileSize)) return { maxSize: true }; // example: 5MB max
        if (files.some(f => !suffixes.some(suffix => f.name.endsWith(suffix)))) return { fileType: true }; 
        return null;
    };
}