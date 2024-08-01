import { AfterViewInit, Component, ElementRef, OnInit, ViewChildren } from '@angular/core';
import { AngularFireStorage } from '@angular/fire/compat/storage';
import { FormBuilder, FormControlName, FormGroup, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { finalize, Observable } from 'rxjs';
import { BaseComponent } from 'src/app/core/components/base.component';
import { DialogType } from 'src/app/core/components/dialogs/dialog.model';
import { WhatsappAuthService } from 'src/app/core/services/whatsapp.service';
import { LocalStore } from 'src/app/core/stores/local.store';

@Component({
  selector: 'app-whats-app',
  templateUrl: './whats-app.component.html',
  styleUrls: ['./whats-app.component.css']
})
export class WhatsAppComponent extends BaseComponent implements OnInit, AfterViewInit {
  @ViewChildren(FormControlName, { read: ElementRef }) formInputElements!: ElementRef[];
  authenticated: boolean = false;
  showBtnQrCode: boolean = false;
  qrCodeText: string = "";
  form!: FormGroup;
  uploadPercent?: Observable<number | undefined>;
  downloadURL: string = "";
  filePath: string = "";
  alterouImg: boolean = false;

  constructor(router: Router, store: LocalStore, dialog: MatDialog, private authService: WhatsappAuthService, private fb: FormBuilder,
    private spinner: NgxSpinnerService, private storage: AngularFireStorage) {
    super(router, store, dialog);

    this.validationMessages = {
      message: {
        required: 'Informe a mensagem',
      },
    };

    super.configurarMensagensValidacaoBase(this.validationMessages);
  }

  ngOnInit(): void {
    this.form = this.fb.group({
      message: ['', [Validators.required]]
    });
  }

  ngAfterViewInit(): void {
    super.configurarValidacaoFormularioBase(this.formInputElements, this.form);
  }

  gerarQRCode(): void {
    this.spinner.show();
    this.authService.getQrCode().subscribe(
      result => {
        this.qrCodeText = result.qrCode;
        this.spinner.hide();
      },
      error => {
        console.error('Error observing QR code:', error);
        this.openDialog('Atenção', 'Ocorreu um erro ao gerar o QrCode, tente novamente.', DialogType.Erro);
        this.spinner.hide();
      }
    );
  }

  checkConnection(): void {
    this.spinner.show();
    this.authService.checkAuthentication().subscribe(
      x => {
        this.authenticated = x.authenticated;
        this.showBtnQrCode = !x.authenticated;
        if (x.authenticated) {
          this.openDialog('Conexão estabelecida com sucesso!', '', DialogType.Sucesso);
        } else {
          this.openDialog('Conexão não estabelecida!',
            'Gere um novo Qr-Code para se autenticar', DialogType.Erro);
        }
        this.spinner.hide();
      }, error => {
        console.error('Error observing autenticacao:', error);
        this.openDialog('Atenção', 'Ocorreu um erro ao verificar a conexão.', DialogType.Erro);
        this.spinner.hide();
      });
  }

  enviarMenssagem() {
    console.log(this.displayMessage);
    if (this.form.invalid) return;

    const message = this.form.get('message')?.value;
    const imageUrl = this.downloadURL;

    console.log('Enviando mensagem...');
    this.spinner.show();
    this.authService.sendMessage('+55 11 96261-5937', message, imageUrl).subscribe(
      x => {
        this.openDialog('Mensagem enviada com sucesso!', '', DialogType.Sucesso);
        this.spinner.hide();
      },
      error => {
        console.error('Error sending message:', error);
        this.openDialog('Atenção', 'Ocorreu um erro ao enviar a mensagem!.', DialogType.Erro);
        this.spinner.hide();
      }
    );
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];

    if (file.type.split('/')[0] !== 'image') {
      this.openDialog('Atenção!', 'Selecione um arquivo de imagem válido (PNG ou JPEG).', DialogType.Erro);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      this.openDialog('Atenção', 'O arquivo é muito grande. O tamanho máximo permitido é de 5MB.', DialogType.Erro);
      return;
    }

    this.spinner.show();
    if (!this.filePath) this.filePath = `imagem/temp`;
    const fileRef = this.storage.ref(this.filePath);
    const task = this.storage.upload(this.filePath, file);

    this.uploadPercent = task.percentageChanges();

    task.snapshotChanges().pipe(
      finalize(() => {
        fileRef.getDownloadURL().subscribe(value => this.downloadURL = value);
        this.alterouImg = true;
        this.spinner.hide();
      })
    ).subscribe();
  }

  removeImage() {
    if (this.filePath)
      this.storage.ref(this.filePath).delete();
  }
}
