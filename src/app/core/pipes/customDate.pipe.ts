import { Pipe, PipeTransform } from '@angular/core';
import { DatePipe } from '@angular/common';

@Pipe({
    name: 'customDate'
})
export class CustomDatePipe implements PipeTransform {

    transform(value: any, format: string): any {
        if (value) {
            const datePipe = new DatePipe('en-US');
            return datePipe.transform(value, format);
        }
        return null;
    }
}