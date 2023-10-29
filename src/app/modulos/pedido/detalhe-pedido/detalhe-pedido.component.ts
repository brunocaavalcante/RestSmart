import { Component, Input } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { BaseComponent } from 'src/app/core/components/base.component';
import { DialogCustomComponent } from 'src/app/core/components/dialogs/dialog-custom/dialog-custom.component';
import { LocalStore } from 'src/app/core/stores/local.store';

@Component({
  selector: 'app-detalhe-pedido',
  templateUrl: './detalhe-pedido.component.html',
  styleUrls: ['./detalhe-pedido.component.css']
})
export class DetalhePedidoComponent extends BaseComponent {
  @Input() inputData: any;

  constructor(route: Router, store: LocalStore, dialog: MatDialog, private dialogRef: MatDialogRef<DialogCustomComponent>) {
    super(route, store, dialog);
    console.log(this.inputData);
  }

  abrirGoogleMaps(nomeRua: string, numero: string) {
    const nomeRuaFormatado = nomeRua.replace(/\s+/g, '+');
    const endereco = `${nomeRuaFormatado} ${numero}`;

    // Crie a URL do Google Maps com o endereço
    const url = `https://www.google.com/maps/search/?api=1&query=${endereco}`;

    // Abra uma nova aba ou janela com o Google Maps
    window.open(url, '_blank');
  }

  closeDialog() {
    this.dialogRef.close();
  }
}
