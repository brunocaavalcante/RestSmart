import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BarraPesquisaComponent } from '../components/barra-pesquisa/barra-pesquisa.component';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TypeaheadModule } from 'ngx-bootstrap/typeahead';
import { NgxSpinnerModule } from 'ngx-spinner';


const COMPONENTS = [
  BarraPesquisaComponent
]

const MODULES = [
  CommonModule,
  FormsModule,
  ReactiveFormsModule,
  TypeaheadModule.forRoot(),
  MatIconModule,
  MatButtonModule,
  NgxSpinnerModule
]

@NgModule({
  declarations: [COMPONENTS],
  imports: [
    MODULES
  ],
  exports: [COMPONENTS, MODULES]
})
export class BaseModule { }
