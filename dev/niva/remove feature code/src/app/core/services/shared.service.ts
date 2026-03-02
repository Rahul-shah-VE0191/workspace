import { Injectable } from "@angular/core";

@Injectable({
    providedIn: 'root'
})
export class SharedService {

  saveToggle:boolean=true;
    constructor() { }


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

  
    roundAmount(value: number): number {
        if (value == null) return 0;
        return Math.floor(value);
    }
}
