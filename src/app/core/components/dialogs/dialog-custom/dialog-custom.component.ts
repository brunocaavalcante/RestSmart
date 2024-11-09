import { AfterViewInit, Component, ComponentFactoryResolver, Inject, Injector, Input, ViewChild, ViewContainerRef } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-custom-dialog',
  template: `
    <div class="dialog-header">
      <span class="material-symbols-outlined close-icon" (click)="closeDialog()">close</span>
    </div>
    <ng-container #dialogContainer></ng-container>
  `,
  styles: [`
    .dialog-header {
      display: flex;
      justify-content: flex-end;
    }
    .close-icon {
      cursor: pointer;
      font-size: 24px;
      color: #555;
      margin: 8px 12px;
    }
  `]
})
export class DialogCustomComponent implements AfterViewInit {
  @ViewChild('dialogContainer', { read: ViewContainerRef }) dialogContainer!: ViewContainerRef;
  @Input() inputData: any;

  constructor(
    private componentFactoryResolver: ComponentFactoryResolver,
    private injector: Injector,
    @Inject(MAT_DIALOG_DATA) public componentData: any,
    private dialogRef: MatDialogRef<DialogCustomComponent>
  ) { }

  ngAfterViewInit() {
    if (this.componentData) {
      const componentFactory = this.componentFactoryResolver.resolveComponentFactory(this.componentData.componentType);
      const componentRef = componentFactory.create(this.injector);

      const instance = componentRef.instance as { inputData: any };
      instance.inputData = this.componentData.inputData;

      this.dialogContainer.insert(componentRef.hostView);
    }
  }

  closeDialog() {
    this.dialogRef.close();
  }
}
