import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
    providedIn: 'root',
})
export class PrintService {

    urlService: string = environment.urlPrintService;
    headers = new HttpHeaders().set('Content-Type', 'application/json');

    constructor(private http: HttpClient) { }

    imprimir(model: any) {
        console.log(model);
        const url = `${this.urlService}Printer/Print`;
        return this.http.post<any>(url, model, { headers: this.headers }).pipe(catchError(this.serviceError));
    }

    serviceError = (error: any) => {
        return throwError(error);
    };
}
