import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { DialogData, DialogType } from '../dialog.model';

@Component({
  selector: 'app-dialog-aviso',
  templateUrl: './dialog-aviso.component.html',
  styleUrls: ['./dialog-aviso.component.css']
})
export class DialogAvisoComponent {
  constructor(
    public dialogRef: MatDialogRef<DialogAvisoComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData
  ) { }

  DialogType = DialogType;

  onConfirm(): void {
    this.dialogRef.close(true);
  }
}
