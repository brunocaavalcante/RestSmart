import { AfterViewInit, Component, ComponentFactoryResolver, Inject, Injector, Input, ViewChild, ViewContainerRef } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

@Component({
  selector: 'app-custom-dialog',
  template: `<ng-container #dialogContainer></ng-container>`,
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

      // Passando o objeto de entrada para o componente filho
      instance.inputData = this.componentData.inputData;

      this.dialogContainer.insert(componentRef.hostView);
    }
  }
}
