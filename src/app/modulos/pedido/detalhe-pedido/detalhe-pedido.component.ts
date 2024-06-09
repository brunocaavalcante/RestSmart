import { Component, Input } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { BaseComponent } from 'src/app/core/components/base.component';
import { DialogCustomComponent } from 'src/app/core/components/dialogs/dialog-custom/dialog-custom.component';
import { StatusPedidoModel } from 'src/app/core/models/pedido.model';
import { PedidoService } from 'src/app/core/services/pedido.service';
import { PrintService } from 'src/app/core/services/print.service';
import { LocalStore } from 'src/app/core/stores/local.store';

@Component({
  selector: 'app-detalhe-pedido',
  templateUrl: './detalhe-pedido.component.html',
  styleUrls: ['./detalhe-pedido.component.css']
})
export class DetalhePedidoComponent extends BaseComponent {
  @Input() inputData: any;

  constructor(route: Router, store: LocalStore,
    dialog: MatDialog, private print: PrintService,
    private pedidoService: PedidoService,
    private dialogRef: MatDialogRef<DialogCustomComponent>) {
    super(route, store, dialog);
  }

  abrirGoogleMaps(nomeRua: string, numero: string) {
    const nomeRuaFormatado = nomeRua.replace(/\s+/g, '+');
    const endereco = `${nomeRuaFormatado} ${numero}`;
    const url = `https://www.google.com/maps/search/?api=1&query=${endereco}`;
    window.open(url, '_blank');
  }

  ImprimirPedido() {
    setTimeout(() => {
      if (this.inputData.status == 'Novo') {
        this.pedidoService.atualizarStatusPedido(this.inputData.id, StatusPedidoModel.pendente);
      }

      this.inputData.trocoPara = this.inputData.trocoPara == '' ? 0 : this.inputData.trocoPara;

      this.pedidoService.atualizarImpressoPedido(this.inputData.id, true);
      this.print.imprimir(this.inputData).subscribe(x => { });
      this.dialogRef.close();
    }, 1000);
  }

  closeDialog() {
    this.dialogRef.close();
  }
}
