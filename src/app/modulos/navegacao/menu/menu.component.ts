import { Component } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { BaseComponent } from 'src/app/core/components/base.component';
import { DialogType } from 'src/app/core/components/dialogs/dialog.model';
import { UsuarioService } from 'src/app/core/services/usuario.service';
import { LocalStore } from 'src/app/core/stores/local.store';

@Component({
  selector: 'app-menu',
  templateUrl: './menu.component.html',
  styleUrls: ['./menu.component.css']
})
export class MenuComponent extends BaseComponent {
  constructor(route: Router, store: LocalStore, dialog: MatDialog) {
    super(route, store, dialog);
  }

  logout() {
    this.store.reset('user');
    this.router.navigate(['/usuario/login']);
  }
}
