import { AfterViewInit, Component, ElementRef, OnInit, ViewChildren } from '@angular/core';
import { FormBuilder, FormControlName, FormGroup, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { BaseComponent } from 'src/app/core/components/base.component';
import { DialogType } from 'src/app/core/components/dialogs/dialog.model';
import { DespesaModel, StatusDespesaModel } from 'src/app/core/models/despesa.model';
import { DespesaService } from 'src/app/core/services/despesa.service';
import { LocalStore } from 'src/app/core/stores/local.store';
import { incluirHoraDate, obterData, timeStampToDate } from 'src/app/core/ultils/ultils';
import { ValidaData } from 'src/app/core/validations/ultils.validation';
import { TipoDespesaComponent } from '../tipo-despesa/tipo-despesa.component';

@Component({
  selector: 'app-nova-despesa',
  templateUrl: './nova-despesa.component.html',
  styleUrls: ['./nova-despesa.component.css']
})
export class NovaDespesaComponent extends BaseComponent implements OnInit, AfterViewInit {
  @ViewChildren(FormControlName, { read: ElementRef }) formInputElements!: ElementRef[];
  form!: FormGroup;
  despesa!: DespesaModel;
  title: string = "Cadastro de Despesa";
  editar: boolean = false;
  listaTipoDespesa: any[] = [];
  listaTipoPagamento: any[] = [];

  constructor(router: Router, store: LocalStore, dialog: MatDialog, private service: DespesaService, private fb: FormBuilder) {
    super(router, store, dialog);

    this.validationMessages = {
      observacao: {
        minlength: 'O nome ser maior que 3 caracteres'
      },
      dataCadastro: {
        required: 'Campo Obrigatório',
        dataInvalida: 'Data no formato inválido.'
      },
      titulo: {
        required: 'Campo Obrigatório',
      },
      valorTotal: {
        required: 'Campo Obrigatório',
      },
      dataVencimento: {
        dataInvalida: 'Data no formato inválido.'
      },
      tipoDespesa: {
        required: 'Campo obrigatório!',
      },
    };

    super.configurarMensagensValidacaoBase(this.validationMessages);
  }

  ngOnInit(): void {
    this.form = this.fb.group({
      titulo: ['', [Validators.required]],
      observacao: [''],
      dataCadastro: ['', [Validators.required, ValidaData]],
      dataVencimento: ['', [ValidaData]],
      valorTotal: ['', [Validators.required]],
      valorPago: [''],
      tipoPagamento: [''],
      tipoDespesa: ['', [Validators.required]]
    });

    setTimeout(() => {
      this.carregaTipoDespesa();
      this.carregarTipoPagamento();
      this.carregarDespesa();
    });
  }

  ngAfterViewInit(): void {
    super.configurarValidacaoFormularioBase(this.formInputElements, this.form);
  }

  carregarDespesa() {
    this.store.getData('despesa').subscribe(x => {
      if (x) {
        this.editar = true;
        this.title = "Editar Despesa";
        this.despesa = x;
        this.form.patchValue({
          titulo: x.titulo,
          observacao: x.observacao,
          dataCadastro: timeStampToDate(x.dataCadastro),
          dataVencimento: timeStampToDate(x.dataVencimento),
          valorTotal: x.valorTotal,
          valorPago: x.valorPago,
          tipoPagamento: x.tipoPagamento.id,
          tipoDespesa: x.tipoDespesa.id
        });
      } else {
        this.form.patchValue({
          dataCadastro: obterData()
        });
      }
    });
  }

  carregaTipoDespesa() {
    this.service.obterTodosTipoDespesas().subscribe(x => this.listaTipoDespesa = x);
  }

  carregarTipoPagamento() {
    this.service.obterTiposPagamento().subscribe(x => this.listaTipoPagamento = x);
  }

  openPopupAddTipoDespesa() {
    const componentType = TipoDespesaComponent;
    const inputData = {};
    this.openCustomDialog({ componentType, inputData }, "1000px");
  }

  salvar() {
    if (this.form.valid) {
      var model = Object.assign({}, this.despesa, this.form.value);
      this.despesa = this.despesa ?? Object.assign({}, this.despesa);

      this.despesa.tipoDespesa = this.listaTipoDespesa.find(x => x.id == model.tipoDespesa);
      this.despesa.valorPago = super.stringToDecimal(model.valorPago) ?? 0;
      this.despesa.valorTotal = super.stringToDecimal(model.valorTotal) ?? 0;
      this.despesa.dataCadastro = incluirHoraDate(model.dataCadastro);
      this.despesa.usuario = this.usuario!;
      this.despesa.observacao = model.observacao ?? "";
      this.despesa.titulo = model.titulo ?? "";

      if (model.dataVencimento) this.despesa.dataVencimento = incluirHoraDate(model.dataVencimento);
      if (model.tipoPagamento) this.despesa.tipoPagamento = this.listaTipoPagamento.find(x => x.id == model.tipoPagamento);

      if (this.editar == false) {
        this.despesa.status = this.retornaStatus(this.despesa);

        this.service.criarDespesa(this.despesa)
          .then(x => {
            this.openDialog('Atenção', "Operação realizada com sucesso!", DialogType.Sucesso);
            this.redirecionarPara('/despesa/');
          })
          .catch(erro => this.openDialog('Atenção', "Ocorreu um erro ao processar os dados, tente novamente", DialogType.Erro));
      }
      else {
        this.despesa.status = this.retornaStatus(this.despesa);

        this.service.atualizarDespesa(this.despesa)
          .then(x => {
            this.openDialog('Atenção', "Operação realizada com sucesso!", DialogType.Sucesso);
            this.redirecionarPara('/despesa/');
          })
          .catch(erro => {
            console.error(erro);
            this.openDialog('Atenção', "Ocorreu um erro ao processar os dados, tente novamente", DialogType.Erro)
          });
      }

      this.store.reset('despesa');
    }
  }

  retornaStatus(item: DespesaModel) {
    var valor = item.valorTotal - item.valorPago;
    return valor > 0 ? StatusDespesaModel.pendente : StatusDespesaModel.pago;
  }

  cancelar() {
    this.store.reset('despesa');
    this.redirecionarPara('/despesa/');
  }
}
