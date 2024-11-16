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
import { minValueValidator } from 'src/app/core/validations/ultils.validation';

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
  contatosPendentes: any[] = [];
  contatosEnviados: any[] = [];
  contatosSelecionados: any[] = [];
  progress: number = 0;
  enviarEmProgresso: boolean = false;
  de: number | null = null;
  ate: number | null = null;

  constructor(router: Router, store: LocalStore, dialog: MatDialog, private authService: WhatsappAuthService, private fb: FormBuilder,
    private spinner: NgxSpinnerService, private storage: AngularFireStorage) {
    super(router, store, dialog);

    this.validationMessages = {
      message: {
        required: 'Informe a mensagem',
      },
      delay: {
        required: 'Informe o tempo de envio',
        minValue: 'O tempo de intervalo minímo é de 3 segundos'
      }
    };

    super.configurarMensagensValidacaoBase(this.validationMessages);
  }

  ngOnInit(): void {
    this.form = this.fb.group({
      message: ['', [Validators.required]],
      delay: ['', [Validators.required, minValueValidator(3)]],
      selectAll: [false]
    });

    this.carregarContatosPendentes();
  }

  ngAfterViewInit(): void {
    super.configurarValidacaoFormularioBase(this.formInputElements, this.form);
  }

  carregarContatosPendentes() {
    if (this.authenticated) {
      this.spinner.show();
      this.authService.obterContatos().subscribe({
        next: (contatos) => {
          this.contatosPendentes = contatos.sort((a: any, b: any) => a.nome.localeCompare(b.nome));
          this.spinner.hide();
        },
        error: (error) => {
          this.openDialog('Atenção', 'Ocorreu um erro ao carregar os contatos, tente novamente.', DialogType.Erro);
          this.spinner.hide();
        }
      });
    }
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
          this.carregarContatosPendentes();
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
    this.validarFormulario(this.form);
    if (this.form.invalid || this.contatosSelecionados.length === 0) return;

    const message = this.form.get('message')?.value;
    const delay = this.form.get('delay')?.value;
    const imageUrl = this.downloadURL;
    this.enviarEmProgresso = true;
    let erro = false;

    // Progresso será calculado conforme os contatos são processados
    let totalContatos = this.contatosSelecionados.length;
    this.progress = 0;

    this.contatosSelecionados.forEach((contato, index) => {
      setTimeout(() => {

        if (this.contatosEnviados.find(x => x.numero === contato.numero)) return;

        this.authService.sendMessage(contato.numero, message, imageUrl).subscribe(
          () => {
            console.log(`${contato.nome} - ${contato.numero}`);
            this.contatosEnviados.push(contato);
            this.contatosPendentes = this.contatosPendentes.filter((c: any) => c.numero !== contato.numero);
            this.progress = ((index + 1) / totalContatos) * 100;
            if (this.progress === 100) {
              this.enviarEmProgresso = false;
            }
          },
          error => {
            console.error('Erro ao enviar mensagem:', error);
            this.openDialog('Erro', 'Erro ao enviar mensagem para ' + contato.nome, DialogType.Erro);
            erro = true;
          }
        );
      }, delay * 1000 * (index + 1));
    });
  }

  onDeChange(event: any) {
    this.de = event.target.value ? parseInt(event.target.value, 10) : null;
  }

  onAteChange(event: any) {
    this.ate = event.target.value ? parseInt(event.target.value, 10) : null;
  }

  onSelectAll(event: any) {

    if (event.target.checked && this.de && this.ate) {
      this.contatosSelecionados = this.contatosPendentes.slice(this.de, this.ate);
    }
    else if (event.target.checked) {
      this.contatosSelecionados = [...this.contatosPendentes];
    } else {
      this.contatosSelecionados = [];
    }
  }

  onSelectContato(event: any, contato: any) {
    if (event.target.checked) {
      this.contatosSelecionados.push(contato);
    } else {
      this.contatosSelecionados = this.contatosSelecionados.filter(c => c.numero !== contato.numero);
    }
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
