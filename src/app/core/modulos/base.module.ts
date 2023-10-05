import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BarraPesquisaComponent } from '../components/barra-pesquisa/barra-pesquisa.component';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

const COMPONENTS = [
  BarraPesquisaComponent
]

@NgModule({
  declarations: [COMPONENTS],
  imports: [
    CommonModule,
    MatIconModule,
    MatButtonModule
  ],
  exports: [COMPONENTS]
})
export class BaseModule { }
