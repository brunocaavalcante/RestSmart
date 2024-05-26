import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
    providedIn: 'root'
})
export class GeocodingService {
    private readonly API_URL = 'https://nominatim.openstreetmap.org/search';

    constructor(private http: HttpClient) { }

    getLatLng(address: string): Observable<{ lat: number, lng: number }> {
        return this.http.get<any>(`${this.API_URL}?q=${encodeURIComponent(address)}&format=json`).pipe(
            map(response => {
                if (response[0]) {
                    return {
                        lat: parseFloat(response[0].lat),
                        lng: parseFloat(response[0].lon)
                    };
                } else {
                    throw new Error('No results found');
                }
            })
        );
    }
}