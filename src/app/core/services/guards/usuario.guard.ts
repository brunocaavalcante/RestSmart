import { Injectable } from '@angular/core';
import { CanActivate, Router, CanLoad } from '@angular/router';
import { LocalStore } from '../../stores/local.store';
import { take } from 'rxjs';

@Injectable()
export class UsuarioGuard implements CanLoad, CanActivate {

    constructor(private router: Router, private store: LocalStore) { }

    private isUserAuthenticated(): Promise<boolean> {
        return this.store.getData('user')
            .pipe(take(1)).toPromise()
            .then(user => !!user); // Verifique se o usuário existe (ou seja, se está autenticado).
    }

    async canLoad(): Promise<boolean> {
        if (!(await this.isUserAuthenticated())) {
            this.router.navigate(['/usuario/login']);
        }
        return true;
    }

    async canActivate(): Promise<boolean> {
        if (!(await this.isUserAuthenticated())) {
            this.router.navigate(['/usuario/login']);
        }
        return true;
    }
}