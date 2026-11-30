import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { environment } from '../../../environments/environment';
import { Passo7Cadunico } from './passo-7-cadunico';
import { PedidoService } from './pedido.service';

describe('Passo7Cadunico', () => {
  let fixture: ComponentFixture<Passo7Cadunico>;
  let tela: HTMLElement;
  let http: HttpTestingController;
  let pedido: PedidoService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Passo7Cadunico],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    pedido = TestBed.inject(PedidoService);
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);

    pedido.nome.set('Zé');
    pedido.idade.set('18-59');
    pedido.pessoas.set('4');
    pedido.local.set('Ibura');
    pedido.contato.set('telefone');
    pedido.telefone.set('(81) 99999-0000');

    fixture = TestBed.createComponent(Passo7Cadunico);
    await fixture.whenStable();
    tela = fixture.nativeElement as HTMLElement;
  });

  afterEach(() => {
    http.verify();
    vi.restoreAllMocks();
  });

  const enviar = () => tela.querySelector<HTMLButtonElement>('.botao-principal')!.click();

  it('não envia sem marcar o consentimento', async () => {
    tela.querySelectorAll<HTMLInputElement>('input[type="radio"]')[2].click(); // Não sei
    enviar();
    await fixture.whenStable();

    expect(tela.textContent).toContain('Marque a caixa para concordar');
    http.expectNone(`${environment.apiUrl}/api/pedidos`);
  });

  it('envia o pedido no formato da API e guarda o código que o back devolve', async () => {
    tela.querySelectorAll<HTMLInputElement>('input[type="radio"]')[2].click(); // Não sei
    tela.querySelector<HTMLInputElement>('#consentimento')!.click();
    enviar();

    const requisicao = http.expectOne(`${environment.apiUrl}/api/pedidos`);
    expect(requisicao.request.body).toEqual({
      nomeOuApelido: 'Zé',
      bairroOuReferencia: 'Ibura',
      numPessoas: 4,
      faixaIdade: 'DE_18_A_59',
      contato: '(81) 99999-0000',
      tipoContato: 'TELEFONE',
      cadunico: 'NAO_SEI',
      consentimentoLgpd: true,
    });
    requisicao.flush({ codigoExibicao: 'K7M2-9QXA' }, { status: 201, statusText: 'Created' });
    await fixture.whenStable();

    expect(pedido.codigo()).toBe('K7M2-9QXA');
  });

  it('mostra a mensagem do back quando ele recusa o pedido', async () => {
    tela.querySelectorAll<HTMLInputElement>('input[type="radio"]')[0].click(); // Sim
    tela.querySelector<HTMLInputElement>('#consentimento')!.click();
    enviar();

    http.expectOne(`${environment.apiUrl}/api/pedidos`).flush(
      {
        status: 400,
        detail: 'Há campos inválidos na requisição.',
        erros: { bairroOuReferencia: 'Informe o bairro/região ou um ponto de referência.' },
      },
      { status: 400, statusText: 'Bad Request' },
    );
    await fixture.whenStable();

    expect(tela.textContent).toContain('Confira os dados');
    expect(tela.textContent).toContain('Informe o bairro/região ou um ponto de referência.');
    expect(tela.textContent).not.toContain('O problema foi do nosso lado');
  });
});
