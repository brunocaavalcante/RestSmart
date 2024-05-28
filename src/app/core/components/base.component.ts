import { ElementRef } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { Router } from "@angular/router";
import { Observable, fromEvent, merge } from "rxjs";
import { DisplayMessage, ValidadorGenerico, ValidationMessages } from "../validations/generic-form-validator";
import { UsuarioModel } from "../models/usuario.model";
import { LocalStore } from "../stores/local.store";
import { MatDialog } from "@angular/material/dialog";
import { DialogData, DialogType } from "./dialogs/dialog.model";
import { DialogAvisoComponent } from "./dialogs/dialog-aviso/dialog-aviso.component";
import { DialogCustomComponent } from "./dialogs/dialog-custom/dialog-custom.component";

export abstract class BaseComponent {

    displayMessage: DisplayMessage = {};
    genericValidator!: ValidadorGenerico;
    validationMessages!: ValidationMessages;
    protected usuario?: UsuarioModel;
    protected qtdOpenDialog: number = 0;

    constructor(protected router: Router, protected store: LocalStore, protected dialog: MatDialog) {
        store.getData('user').subscribe(value => this.usuario = value);
    }

    protected redirecionarPara(rota: string, parametros?: any) {
        if (parametros) {
            this.router.navigate([rota], { queryParams: parametros });
        } else {
            this.router.navigate([rota]);
        }
    }

    goBack() {
        window.history.back();
    }

    protected configurarMensagensValidacaoBase(validationMessages: ValidationMessages) {
        this.genericValidator = new ValidadorGenerico(validationMessages);
    }

    protected configurarValidacaoFormularioBase(
        formInputElements: ElementRef[],
        formGroup: FormGroup) {

        let controlBlurs: Observable<any>[] = formInputElements
            .map((formControl: ElementRef) => fromEvent(formControl.nativeElement, 'blur'));

        merge(...controlBlurs).subscribe(() => { //No evento blur em um formcontrol vamos validar o formgroup
            this.validarFormulario(formGroup)
        });

        let controlChanges: Observable<any>[] = formInputElements
            .map((formControl: ElementRef) => fromEvent(formControl.nativeElement, 'change'));

        merge(...controlChanges).subscribe(() => { //No evento change em um formcontrol vamos validar o formgroup
            this.validarFormulario(formGroup)
        });
    }

    protected validarFormulario(formGroup: FormGroup) {
        this.displayMessage = this.genericValidator.processarMensagens(formGroup);
    }

    protected formataValor(valor: number) {
        var value = valor.toLocaleString().split(',');

        if (value.length == 1) {
            return `R$ ${value[0]},00`;
        }

        if (value[1].length === 1) {
            return `R$ ${value[0]},${value[1]}0`;
        }

        return 'R$' + value;
    }

    protected stringToDecimal(moeda: string): number | null {
        // Remove o "R$" e quaisquer espaços em branco da string
        const valorLimpo = moeda.toString().replace(/[^\d,.-]/g, '');
        const valorComPonto = valorLimpo.replace(',', '.');
        const numero = parseFloat(valorComPonto);

        // Verifica se o resultado é um número válido (não-NaN)
        if (!isNaN(numero)) {
            return numero;
        }

        return null;
    }

    protected openDialog(title: string, descricao: string, tipo: DialogType, disableClose: boolean = false) {
        const data: DialogData = {
            title: title,
            okButton: 'OK',
            description: descricao,
            type: tipo
        };
        return this.dialog.open(DialogAvisoComponent, { width: '500px', data: data, disableClose: disableClose });
    }

    protected openCustomDialog(data: any, width?: string): void {
        this.qtdOpenDialog++;
        if (this.qtdOpenDialog > 1) return;

        this.dialog.open(DialogCustomComponent, {
            width: width ?? "550px",
            data: data
        }).afterClosed().subscribe(() => {
            this.qtdOpenDialog = 0;
        });
    }
}