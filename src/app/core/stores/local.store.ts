import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class LocalStore {
    private store: { [key: string]: BehaviorSubject<any> } = {};

    setData(key: string, value: any) {
        if (!this.store[key]) {
            this.store[key] = new BehaviorSubject<any>(value);
        } else {
            this.store[key].next(value);
        }
    }

    getData(key: string): Observable<any> {
        if (!this.store[key]) {
            this.store[key] = new BehaviorSubject<any>(null);
        }
        return this.store[key].asObservable();
    }

    reset(key: string) {
        if (this.store[key]) {
            this.store[key].next(null);
            delete this.store[key];
        }
    }
}