import { Component } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { BaseComponent } from 'src/app/core/components/base.component';
import { LocalStore } from 'src/app/core/stores/local.store';

@Component({
  selector: 'app-menu-side-resume',
  templateUrl: './menu-side-resume.component.html',
  styleUrls: ['./menu-side-resume.component.css']
})
export class MenuSideResumeComponent extends BaseComponent {

  constructor(router: Router, store: LocalStore, dialog: MatDialog) {
    super(router, store, dialog);
  }
}
