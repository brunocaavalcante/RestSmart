import { Component, OnInit } from '@angular/core';
import { UsuarioModel } from './core/models/usuario.model';
import { Observable } from 'rxjs';
import { LocalStore } from './core/stores/local.store';
import { Router } from '@angular/router';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  title = 'RestSmart';
  public usuario$: Observable<UsuarioModel> = this.store.getData('user');

  constructor(private store: LocalStore, private router: Router) {
  }
  ngOnInit(): void {
    this.usuario$.subscribe(user => {
      if (!user) {
        //this.router.navigate(['/usuario/login']);
      }
    })
  }

}
