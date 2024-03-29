import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { BaseComponent } from 'src/app/core/components/base.component';
import { DialogType } from 'src/app/core/components/dialogs/dialog.model';
import { NotificacaoService } from 'src/app/core/services/notificacoes.service';
import { LocalStore } from 'src/app/core/stores/local.store';
import { incluirHoraDate, obterData } from 'src/app/core/ultils/ultils';

@Component({
  selector: 'app-notificacoes',
  templateUrl: './notificacoes.component.html',
  styleUrls: ['./notificacoes.component.css']
})
export class NotificacoesComponent extends BaseComponent implements OnInit {
  msg: string = "";
  lista: any = [];
  data: any;

  constructor(route: Router, store: LocalStore, dialog: MatDialog, private service: NotificacaoService) {
    super(route, store, dialog);
  }

  ngOnInit(): void {
    this.data = obterData();
    this.listarNotificacoes();
  }

  listarNotificacoes() {
    this.store.getData('notificacoes').subscribe(x => {
      if (x) {
        this.lista = x;
      } else {
        this.service.obterPorData(new Date(this.data.replace("-", ","))).subscribe(x => {
          this.lista = x;
        },
          erro => {
            console.error(erro);
          });
      }
    })

  }

  adicionar() {
    if (this.msg) {
      var notificacao: any = {
        data: incluirHoraDate(this.data),
        usuario: this.usuario,
        msg: this.msg
      }

      this.service.criar(notificacao)
        .then(x => {
          this.msg = "";
          this.openDialog("Sucesso", "Notificação criada com sucesso!", DialogType.Sucesso);
        })
        .catch(erro => {
          console.error(erro);
          this.openDialog('Alerta!', "Ocorreu um erro ao inserir", DialogType.Erro);
        });
    }
    else {
      this.openDialog('Alerta!', "A descrição da notificação é obrigatória.", DialogType.Erro);
    }
  }

  excluir(item: any) {
    if (item) {
      this.service.excluir(item).then(x => {
        this.openDialog("Sucesso", "Notificação excluida com sucesso!", DialogType.Sucesso);
      })
        .catch(erro => {
          console.error(erro);
          this.openDialog('Alerta!', "Ocorreu um erro ao excluir", DialogType.Erro);
        });
    }

  }

}
