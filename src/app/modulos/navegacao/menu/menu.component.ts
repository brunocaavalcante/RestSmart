import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { BaseComponent } from 'src/app/core/components/base.component';
import { DialogType } from 'src/app/core/components/dialogs/dialog.model';
import { NotificacaoService } from 'src/app/core/services/notificacoes.service';
import { UsuarioService } from 'src/app/core/services/usuario.service';
import { LocalStore } from 'src/app/core/stores/local.store';

@Component({
  selector: 'app-menu',
  templateUrl: './menu.component.html',
  styleUrls: ['./menu.component.css']
})
export class MenuComponent extends BaseComponent implements OnInit {
  notificacoes: string = "";

  constructor(route: Router, store: LocalStore, dialog: MatDialog, private service: NotificacaoService) {
    super(route, store, dialog);
  }
  ngOnInit(): void {
    this.store.getData('notificacoes').subscribe(x => {
      if (x) {
        this.notificacoes = x.length > 0 ? x.length.toString() : "";
      } else {
        this.service.obterPorData(new Date()).subscribe(x => {
          this.notificacoes = x.length > 0 ? x.length.toString() : "";
        },
          erro => {
            console.error(erro);
          });
      }
    })
  }

  logout() {
    this.store.reset('user');
    this.router.navigate(['/usuario/login']);
  }
}
