import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdministracaoAppComponent } from './administracao.app.component';
import { AdministracaoRoutingModule } from './administracao.route';
import { MenuAdmComponent } from './menu-adm/menu-adm.component';

@NgModule({
  declarations: [AdministracaoAppComponent, MenuAdmComponent],
  imports: [
    CommonModule,
    AdministracaoRoutingModule
  ]
})
export class AdministracaoModule { }
