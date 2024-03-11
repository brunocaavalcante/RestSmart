import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MenuComponent } from './menu/menu.component';
import { RouterModule } from '@angular/router';
import { AngularMaterialModule } from 'src/app/core/modulos/angular-material.module';
import { MenuSideResumeComponent } from './menu-side-resume/menu-side-resume.component';
import { HomeComponent } from './home/home.component';
import { BaseModule } from 'src/app/core/modulos/base.module';



@NgModule({
  declarations: [
    MenuComponent,
    MenuSideResumeComponent,
    HomeComponent
  ],
  imports: [
    CommonModule,
    RouterModule,
    AngularMaterialModule,
    BaseModule
  ],
  exports: [
    MenuComponent,
    MenuSideResumeComponent
  ]
})
export class NavegacaoModule { }
