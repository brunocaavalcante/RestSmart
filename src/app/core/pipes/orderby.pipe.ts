import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'orderBy'
})
export class OrderByPipe implements PipeTransform {
    transform(value: any[], properties: string[], reverse: boolean = false): any[] {
        if (!Array.isArray(value)) {
            return value;
        }

        return value.sort((a: any, b: any) => {
            for (let i = 0; i < properties.length; i++) {
                const propA = this.getPropertyValue(a, properties[i]);
                const propB = this.getPropertyValue(b, properties[i]);

                if (propA < propB) {
                    return reverse ? 1 : -1;
                } else if (propA > propB) {
                    return reverse ? -1 : 1;
                }
            }
            return 0;
        });
    }

    private getPropertyValue(item: any, property: string): any {
        if (!item || !property) {
            return;
        }

        const properties = property.split('.');
        let value = item;

        for (const prop of properties) {
            value = value[prop];
        }

        return value;
    }
}
