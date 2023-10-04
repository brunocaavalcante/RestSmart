import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MenuComponent } from './menu/menu.component';
import { RouterModule } from '@angular/router';
import { AngularMaterialModule } from 'src/app/core/modulos/angular-material.module';
import { MenuSideResumeComponent } from './menu-side-resume/menu-side-resume.component';



@NgModule({
  declarations: [
    MenuComponent,
    MenuSideResumeComponent
  ],
  imports: [
    CommonModule,
    RouterModule,
    AngularMaterialModule
  ],
  exports: [
    MenuComponent,
    MenuSideResumeComponent
  ]
})
export class NavegacaoModule { }
