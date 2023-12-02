import { Component, OnInit } from '@angular/core';
import { ClienteService } from 'src/app/core/services/cliente.service';

@Component({
  selector: 'app-relatorio-fiados',
  templateUrl: './relatorio-fiados.component.html',
  styleUrls: ['./relatorio-fiados.component.css']
})
export class RelatorioFiadosComponent implements OnInit {
  itensCard1: any[] = [];
  date: string = "";
  filteredItensCard1: any[] = [];

  constructor(private clienteService: ClienteService) { }

  ngOnInit(): void {
    this.date = this.formatDate(new Date());
    this.obterClientes();
  }

  obterClientes() {
    this.clienteService.obterTodosClientes().subscribe(clients => {
      this.itensCard1 = clients
        .filter(client => client.diaPagamento && client.diaPagamento > 0)
        .sort((a, b) => a.diaPagamento - b.diaPagamento);

      this.filteredItensCard1 = this.itensCard1;
    });
  }

  filterClients(searchTerm: any): void {
    this.filteredItensCard1 = this.itensCard1.filter(client =>
      client.nome.toLowerCase().includes(searchTerm.value.toLowerCase())
    );
  }

  private formatDate(date: Date): string {
    const month = date.getMonth() + 1;
    const year = date.getFullYear();
    return `${month}/${year}`;
  }
}
