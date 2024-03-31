import { Component, Input } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { forkJoin } from 'rxjs';
import { BaseComponent } from 'src/app/core/components/base.component';
import { DialogType } from 'src/app/core/components/dialogs/dialog.model';
import { PedidoService } from 'src/app/core/services/pedido.service';
import { LocalStore } from 'src/app/core/stores/local.store';

@Component({
  selector: 'app-pedidos-pendentes-cliente',
  templateUrl: './pedidos-pendentes-cliente.component.html',
  styleUrls: ['./pedidos-pendentes-cliente.component.css']
})
export class PedidosPendentesClienteComponent extends BaseComponent {
  @Input()
  inputData: any;
  listaStatus: any[] = ["Pendente", "Pago", "Excluido"];

  constructor(route: Router,
    dialog: MatDialog,
    store: LocalStore,
    private spinner: NgxSpinnerService,
    private service: PedidoService) {
    super(route, store, dialog);
  }

  changeStatus(index: any, event: any) {
    if (event) {
      this.inputData.pedidos[index].status = event.target.value;
      this.inputData.pedidos[index].alterado = true;
    }
  }

  salvar() {
    try {
      this.spinner.show();
      const requests = this.inputData.pedidos
        .filter((p: any) => p.alterado)
        .map((p: any) => {
          debugger;
          if (p.status == 'Pago') this.service.atualizarStatusPedido(p.id, p.status);
          if (p.status == 'Excluido') this.service.excluirPedido(p);
        });

      if (requests.length === 0) return;

      forkJoin(requests).subscribe(
        () => {
          this.openDialog("Operação efetuada com sucesso!", "", DialogType.Sucesso);
          this.spinner.hide();
        },
        (error: any) => {
          console.error(error);
          this.openDialog("Atenção", "Erro ao atualizar, tente novamente!", DialogType.Erro);
          this.spinner.hide();
        }
      );
    } catch (ex) {
      console.error(ex);
      this.openDialog("Atenção", "Erro ao excluir, tente novamente!", DialogType.Erro);
      this.spinner.hide();
    }
  }
}
