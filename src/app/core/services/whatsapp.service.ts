import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';

@Injectable({
    providedIn: 'root'
})
export class WhatsappAuthService {
    url = environment.urlWhatsApp;
    constructor(private http: HttpClient) { }

    public getQrCode() {
        return this.http.get<any>(`${this.url}/qr-code`);
    }

    public obterContatos() {
        return this.http.get<any>(`${this.url}/contatos`);
    }

    public checkAuthentication() {
        return this.http.get<any>(`${this.url}/verifica-conexao`);
    }

    public sendMessageAll(message: string, imageUrl: string): Observable<any> {
        return this.http.post(`${this.url}/send-message-all`, { message, imageUrl });
    }

    public sendMessage(phoneNumber: string, message: string, imageUrl: string): Observable<any> {
        const formattedPhoneNumber = phoneNumber.replace(/\D/g, '');
        return this.http.post<any>(`${this.url}/send-message`, { phoneNumber: formattedPhoneNumber, message, imageUrl });
    }
}
