import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { NgxMaskPipe } from 'ngx-mask';
import { FormsModule } from '@angular/forms';
import { ClienteService } from 'src/app/core/services/cliente.service';
import { LocalStore } from 'src/app/core/stores/local.store';
import { NovoClienteComponent } from 'src/app/modulos/cliente/novo-cliente/novo-cliente.component';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'app-pesquisa-cliente-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatTableModule,
    MatButtonModule,
    NgxMaskPipe,
    MatTooltipModule,
    FormsModule
  ],
  templateUrl: './pesquisa-cliente-dialog.component.html',
  styleUrl: './pesquisa-cliente-dialog.component.css'
})
export class PesquisaClienteDialogComponent implements OnInit {
  displayedColumns: string[] = ['telefone', 'nome'];
  listaClientes: any[] = [];
  clientesFiltrados: any[] = [];
  searchTerm: string = '';

  constructor(
    private dialogRef: MatDialogRef<PesquisaClienteDialogComponent>,
    private clienteService: ClienteService,
    private store: LocalStore,
    private dialog: MatDialog,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) { }

  ngOnInit() {
    this.carregarClientes();
  }

  carregarClientes() {
    this.store.getData('clientes').subscribe({
      next: (value) => {
        if (value) {
          this.listaClientes = value.sort((a: any, b: any) => a.nome.localeCompare(b.nome));
          this.clientesFiltrados = this.listaClientes;
        } else {
          this.clienteService.obterTodosClientes().subscribe({
            next: (clientes) => {
              this.store.setData('clientes', clientes);
              this.listaClientes = clientes.sort((a, b) => a.nome.localeCompare(b.nome));
              this.clientesFiltrados = this.listaClientes;
            },
            error: (error) => {
              console.error('Error loading clients:', error);
              this.listaClientes = [];
              this.clientesFiltrados = [];
            }
          });
        }
      },
      error: (error) => {
        console.error('Error accessing store:', error);
        this.listaClientes = [];
        this.clientesFiltrados = [];
      }
    });
  }

  filtrarClientes(event: any) {
    const value = event.target.value.toLowerCase();
    this.clientesFiltrados = this.listaClientes.filter(cliente =>
      cliente.nome.toLowerCase().includes(value) ||
      cliente.telefone.includes(value)
    );
  }

  selecionarCliente(cliente: any) {
    this.dialogRef.close(cliente);
  }

  fechar() {
    this.dialogRef.close();
  }

  novoCliente() {
    const dialogRef = this.dialog.open(NovoClienteComponent, {
      width: '800px',
      data: { isDialog: true }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.carregarClientes();
        this.dialogRef.close(result);
      }
    });
  }
}
