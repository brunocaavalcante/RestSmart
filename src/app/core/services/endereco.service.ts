import { Injectable } from "@angular/core";
import { BaseService } from "./base.service";
import { HttpClient } from "@angular/common/http";

@Injectable({
    providedIn: 'root'
})
export class EnderecoService extends BaseService {
    constructor(private http: HttpClient) {
        super();
    }

    getEnderecoByCep(cep: string) {
        return this.http.get(`https://viacep.com.br/ws/${cep}/json/`);
    }
}