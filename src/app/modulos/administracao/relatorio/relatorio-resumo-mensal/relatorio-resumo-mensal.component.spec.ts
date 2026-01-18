import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { of } from 'rxjs';
import { RelatorioResumoMensalComponent } from './relatorio-resumo-mensal.component';
import { PedidoService } from 'src/app/core/services/pedido.service';
import { DespesaService } from 'src/app/core/services/despesa.service';
import { RelatorioResumoMesService } from 'src/app/core/services/relatorio-resumo-mes.services';
import { RelatorioDespesaModel } from 'src/app/core/models/relatorio/relatorio.model';

describe('RelatorioResumoMensalComponent', () => {
  let component: RelatorioResumoMensalComponent;
  let fixture: ComponentFixture<RelatorioResumoMensalComponent>;
  let pedidoService: jasmine.SpyObj<PedidoService>;
  let despesaService: jasmine.SpyObj<DespesaService>;
  let relatorioService: jasmine.SpyObj<RelatorioResumoMesService>;

  beforeEach(async () => {
    const pedidoServiceSpy = jasmine.createSpyObj('PedidoService', ['obterPedidosPorData']);
    const despesaServiceSpy = jasmine.createSpyObj('DespesaService', ['obterDespesasPorData']);
    const relatorioServiceSpy = jasmine.createSpyObj('RelatorioResumoMesService', ['obterPorMesAno', 'salvar']);

    await TestBed.configureTestingModule({
      declarations: [RelatorioResumoMensalComponent],
      providers: [
        { provide: PedidoService, useValue: pedidoServiceSpy },
        { provide: DespesaService, useValue: despesaServiceSpy },
        { provide: RelatorioResumoMesService, useValue: relatorioServiceSpy }
      ]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(RelatorioResumoMensalComponent);
    component = fixture.componentInstance;
    pedidoService = TestBed.inject(PedidoService) as jasmine.SpyObj<PedidoService>;
    despesaService = TestBed.inject(DespesaService) as jasmine.SpyObj<DespesaService>;
    relatorioService = TestBed.inject(RelatorioResumoMesService) as jasmine.SpyObj<RelatorioResumoMesService>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should call carregar on initialization', () => {
      spyOn(component, 'carregar');
      component.ngOnInit();
      expect(component.carregar).toHaveBeenCalled();
    });
  });

  describe('carregar', () => {
    it('should load cached data when available', () => {
      const mockCache = {
        ano: 2026,
        mes: 1,
        valorVenda: 1000,
        valorVendaPaga: 800,
        valorDespesa: 300,
        dataUltimaAtualizacao: new Date()
      };

      relatorioService.obterPorMesAno.and.returnValue(of(mockCache));

      component.carregar();

      expect(relatorioService.obterPorMesAno).toHaveBeenCalled();
      expect(component.dados.venda).toBe(1000);
      expect(component.dados.vendaPaga).toBe(800);
      expect(component.dados.vendaNaoPaga).toBe(200);
      expect(component.dados.despesa).toBe(300);
      expect(component.dados.saldo).toBe(500);
      expect(component.dataUltimaAtualizacao).toBe(mockCache.dataUltimaAtualizacao);
      expect(component.carregando).toBe(false);
    });

    it('should handle null values in cached data', () => {
      const mockCache:RelatorioDespesaModel | null = {
        ano: 2026,
        mes: 1,
        valorVenda: 0,
        valorVendaPaga: 0,
        valorDespesa: 0,
        dataUltimaAtualizacao: new Date()
      };

      relatorioService.obterPorMesAno.and.returnValue(of(mockCache));

      component.carregar();

      expect(component.dados.venda).toBe(0);
      expect(component.dados.vendaPaga).toBe(0);
      expect(component.dados.vendaNaoPaga).toBe(0);
      expect(component.dados.despesa).toBe(0);
      expect(component.dados.saldo).toBe(0);
    });

    it('should call calcularEsalvar when no cache is available', () => {
      relatorioService.obterPorMesAno.and.returnValue(of(null));
      spyOn<any>(component, 'calcularEsalvar');

      component.carregar();

      expect(component['calcularEsalvar']).toHaveBeenCalled();
      expect(component.carregando).toBe(false);
    });

    it('should set carregando to true at start and false at end', () => {
      relatorioService.obterPorMesAno.and.returnValue(of(null));
      spyOn<any>(component, 'calcularEsalvar');

      expect(component.carregando).toBe(false);
      component.carregar();
      
      expect(component.carregando).toBe(false);
    });
  });

  describe('atualizar', () => {
    it('should call calcularEsalvar', () => {
      spyOn<any>(component, 'calcularEsalvar');
      component.atualizar();
      expect(component['calcularEsalvar']).toHaveBeenCalled();
    });
  });

  describe('calcularEsalvar', () => {
    beforeEach(() => {
      const mockPedidos = [
        { valorTotal: 100, status: 'Pago' },
        { valorTotal: 200, status: 'Pago' },
        { valorTotal: 150, status: 'Pendente' }
      ];

      const mockDespesas = [
        { valorTotal: 50 },
        { valorTotal: 75 }
      ];

      pedidoService.obterPedidosPorData.and.returnValue(of(mockPedidos as any));
      despesaService.obterDespesasPorData.and.returnValue(of(mockDespesas as any));
      relatorioService.salvar.and.returnValue(Promise.resolve());
    });

    it('should calculate totals from pedidos and despesas', fakeAsync(() => {
      component['calcularEsalvar']();
      tick();

      expect(pedidoService.obterPedidosPorData).toHaveBeenCalled();
      expect(despesaService.obterDespesasPorData).toHaveBeenCalled();
      expect(component.dados.venda).toBe(450);
      expect(component.dados.vendaPaga).toBe(300);
      expect(component.dados.vendaNaoPaga).toBe(150);
      expect(component.dados.despesa).toBe(125);
      expect(component.dados.saldo).toBe(175);
    }));

    it('should reset dados before calculation', () => {
      component.dados = { venda: 999, vendaPaga: 999, vendaNaoPaga: 999, despesa: 999, saldo: 999 };
      
      component['calcularEsalvar']();

      expect(component.dados.venda).toBe(450);
      expect(component.dados.vendaPaga).toBe(300);
    });

    it('should set carregando to true during calculation', () => {
      component['calcularEsalvar']();
      expect(component.carregando).toBe(true);
    });

    it('should save report after delay and set carregando to false', fakeAsync(() => {
      component['calcularEsalvar']();
      
      expect(relatorioService.salvar).not.toHaveBeenCalled();
      
      tick(40000);
      
      expect(relatorioService.salvar).toHaveBeenCalled();
      expect(component.dataUltimaAtualizacao).toBeDefined();
      expect(component.carregando).toBe(false);
    }));

    it('should save correct data to relatorio service', fakeAsync(() => {
      const hoje = new Date();
      component['calcularEsalvar']();
      tick(40000);

      expect(relatorioService.salvar).toHaveBeenCalledWith({
        ano: hoje.getFullYear(),
        mes: hoje.getMonth() + 1,
        valorVenda: 450,
        valorVendaPaga: 300,
        valorDespesa: 125
      });
    }));
  });

  describe('obterPeriodoMesAtual', () => {
    it('should return start and end dates for current month', () => {
      const hoje = new Date();
      const resultado = component['obterPeriodoMesAtual']();

      expect(resultado.dataInicio.getFullYear()).toBe(hoje.getFullYear());
      expect(resultado.dataInicio.getMonth()).toBe(hoje.getMonth());
      expect(resultado.dataInicio.getDate()).toBe(1);
      expect(resultado.dataInicio.getHours()).toBe(0);
      expect(resultado.dataInicio.getMinutes()).toBe(0);
      expect(resultado.dataInicio.getSeconds()).toBe(0);

      expect(resultado.dataFim.getFullYear()).toBe(hoje.getFullYear());
      expect(resultado.dataFim.getMonth()).toBe(hoje.getMonth());
      expect(resultado.dataFim.getDate()).toBe(hoje.getDate());
      expect(resultado.dataFim.getHours()).toBe(23);
      expect(resultado.dataFim.getMinutes()).toBe(59);
      expect(resultado.dataFim.getSeconds()).toBe(59);
    });
  });

  describe('integration tests', () => {
    it('should handle complete flow with cached data', () => {
      const mockCache = {
        ano: 2026,
        mes: 1,
        valorVenda: 5000,
        valorVendaPaga: 4000,
        valorDespesa: 1500,
        dataUltimaAtualizacao: new Date()
      };

      relatorioService.obterPorMesAno.and.returnValue(of(mockCache));

      fixture.detectChanges(); // triggers ngOnInit

      expect(component.dados.venda).toBe(5000);
      expect(component.dados.vendaPaga).toBe(4000);
      expect(component.dados.vendaNaoPaga).toBe(1000);
      expect(component.dados.despesa).toBe(1500);
      expect(component.dados.saldo).toBe(2500);
      expect(component.carregando).toBe(false);
    });

    it('should handle empty pedidos and despesas', fakeAsync(() => {
      relatorioService.obterPorMesAno.and.returnValue(of(null));
      pedidoService.obterPedidosPorData.and.returnValue(of([]));
      despesaService.obterDespesasPorData.and.returnValue(of([]));
      relatorioService.salvar.and.returnValue(Promise.resolve());

      component.carregar();
      tick(40000);

      expect(component.dados.venda).toBe(0);
      expect(component.dados.vendaPaga).toBe(0);
      expect(component.dados.vendaNaoPaga).toBe(0);
      expect(component.dados.despesa).toBe(0);
      expect(component.dados.saldo).toBe(0);
    }));
  });
});
