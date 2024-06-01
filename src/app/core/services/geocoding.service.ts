import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
interface GeoResponse {
    lat: string;
    lon: string;
}

interface OSRMResponse {
    routes: { distance: number }[];
}

@Injectable({
    providedIn: 'root'
})
export class GeocodingService {
    private nominatimUrl = 'https://nominatim.openstreetmap.org/search';
    private osrmUrl = 'http://router.project-osrm.org/route/v1/driving';

    constructor(private http: HttpClient) { }

    geocodeAddress(address: string): Observable<GeoResponse> {
        const url = `${this.nominatimUrl}?q=${encodeURIComponent(address)}&format=json&limit=1`;
        return this.http.get<GeoResponse[]>(url).pipe(map((res) => res[0]));
    }

    calculateDistance(coord1: GeoResponse, coord2: GeoResponse): Observable<number> {
        const url = `${this.osrmUrl}/${coord1.lon},${coord1.lat};${coord2.lon},${coord2.lat}?overview=false`;
        return this.http.get<OSRMResponse>(url).pipe(
            map((res) => {
                console.log(res);
                if (res.routes.length > 0) {
                    return res.routes[0].distance / 1000; // Convert meters to kilometers
                } else {
                    throw new Error('No route found');
                }
            })
        );
    }
}