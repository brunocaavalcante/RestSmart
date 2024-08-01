import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BarraPesquisaComponent } from '../components/barra-pesquisa/barra-pesquisa.component';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TypeaheadModule } from 'ngx-bootstrap/typeahead';
import { NgxSpinnerModule } from 'ngx-spinner';
import { TimestampToDatePipe } from '../pipes/timestamp-to-date.pipe';
import { OrderByPipe } from '../pipes/orderby.pipe';
import { NumberOnlyDirective } from '../diretivas/number-only';
import { CustomDatePipe } from '../pipes/customDate.pipe';
import { QRCodeModule } from 'angularx-qrcode';


const COMPONENTS = [
  BarraPesquisaComponent
]

const PIPES = [
  TimestampToDatePipe,
  OrderByPipe,
  CustomDatePipe
]

const DIRETIVAS = [
  NumberOnlyDirective
];

const MODULES = [
  CommonModule,
  FormsModule,
  ReactiveFormsModule,
  TypeaheadModule.forRoot(),
  MatIconModule,
  MatButtonModule,
  NgxSpinnerModule,
  QRCodeModule
]

@NgModule({
  declarations: [COMPONENTS, PIPES, DIRETIVAS],
  imports: [MODULES],
  exports: [COMPONENTS, MODULES, PIPES, DIRETIVAS]
})
export class BaseModule { }
