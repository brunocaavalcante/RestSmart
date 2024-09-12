import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject } from 'rxjs';
import { HttpClient } from '@angular/common/http';

@Injectable({
    providedIn: 'root'
})
export class WhatsappAuthService {

    constructor(private http: HttpClient) { }

    public getQrCode() {
        return this.http.get<any>('http://localhost:3000/qr-code');
    }

    public obterContatos() {
        return this.http.get<any>('http://localhost:3000/contatos');
    }

    public checkAuthentication() {
        return this.http.get<any>('http://localhost:3000/verifica-conexao');
    }

    public sendMessageAll(message: string, imageUrl: string): Observable<any> {
        return this.http.post('http://localhost:3000/send-message-all', { message, imageUrl });
    }

    public sendMessage(phoneNumber: string, message: string, imageUrl: string): Observable<any> {
        const formattedPhoneNumber = phoneNumber.replace(/\D/g, '');
        return this.http.post<any>('http://localhost:3000/send-message', { phoneNumber: formattedPhoneNumber, message, imageUrl });
    }
}
