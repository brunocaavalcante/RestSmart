import { Pipe, PipeTransform } from '@angular/core';
import { DatePipe } from '@angular/common';

@Pipe({
    name: 'timestampToDate'
})
export class TimestampToDatePipe implements PipeTransform {
    transform(timestamp: any): string | null {
        if (timestamp) {
            const date = timestamp.toDate(); // Converte o Timestamp em um objeto Date
            return new DatePipe('en-US').transform(date, 'dd/MM/yyyy hh:mm');
        }
        return '';
    }
}
