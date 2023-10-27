import { Pipe, PipeTransform } from '@angular/core';
import { Timestamp } from 'firebase/firestore';

@Pipe({
    name: 'timestampToDate'
})
export class TimestampToDatePipe implements PipeTransform {
    transform(timestamp: Timestamp): string | null {
        if (timestamp) {
            const date = timestamp.toDate(); // Converte o Timestamp em um objeto Date

            const options: Intl.DateTimeFormatOptions = {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
            };

            const formattedDate = date.toLocaleString('pt-BR', options);

            return formattedDate || '';
        }
        return '';
    }
}
