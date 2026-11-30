import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { environment } from '../../../environments/environment';
import { CadastroEntidade } from './cadastro-entidade';

describe('CadastroEntidade', () => {
  let fixture: ComponentFixture<CadastroEntidade>;
  let tela: HTMLElement;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CadastroEntidade],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(CadastroEntidade);
    await fixture.whenStable();
    tela = fixture.nativeElement as HTMLElement;
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    http.verify();
    vi.restoreAllMocks();
  });

  function digitar(id: string, texto: string): void {
    const campo = tela.querySelector<HTMLInputElement | HTMLTextAreaElement>(`#${id}`)!;
    campo.value = texto;
    campo.dispatchEvent(new Event('input'));
  }

  /** Preenche tudo o que é obrigatório, menos o consentimento. */
  function preencher(documento = ''): void {
    tela.querySelectorAll<HTMLInputElement>('input[type="radio"]')[0].click();
    digitar('nome', 'Cozinha da Dona Maria');
    digitar('documento', documento);
    digitar('telefone', '81999990000');
    digitar('bairro', 'Guabiraba');
    digitar('ano', '2020');
    digitar('descricao', 'Servimos refeições');
  }

  const marcarConsentimento = () => tela.querySelector<HTMLInputElement>('#consentimento')!.click();
  const enviar = () => tela.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();

  it('pede o consentimento antes de enviar', async () => {
    preencher();
    enviar();
    await fixture.whenStable();

    expect(tela.textContent).toContain('Marque a caixa para concordar');
    http.expectNone(`${environment.apiUrl}/api/entidades`);
  });

  it('recusa um documento que não confere, sem chamar a API', async () => {
    preencher('12345678901');
    marcarConsentimento();
    enviar();
    await fixture.whenStable();

    expect(tela.textContent).toContain('não confere');
    http.expectNone(`${environment.apiUrl}/api/entidades`);
  });

  it('aceita um CPF válido e envia o consentimento marcado', async () => {
    preencher('529.982.247-25');
    marcarConsentimento();
    enviar();

    const requisicao = http.expectOne(`${environment.apiUrl}/api/entidades`);
    expect(requisicao.request.body).toMatchObject({
      documento: '529.982.247-25',
      consentimentoLgpd: true,
    });
    requisicao.flush({ id: 1 }, { status: 201, statusText: 'Created' });
    await fixture.whenStable();

    expect(tela.textContent).toContain('Pré-cadastro enviado');
  });

  it('mostra o erro do back no campo certo, e não "problema do nosso lado"', async () => {
    preencher();
    marcarConsentimento();
    enviar();

    http
      .expectOne(`${environment.apiUrl}/api/entidades`)
      .flush(
        { status: 400, detail: 'Há campos inválidos.', erros: { bairro: 'Informe o bairro.' } },
        { status: 400, statusText: 'Bad Request' },
      );
    await fixture.whenStable();

    expect(tela.querySelector('#bairro-erro')?.textContent).toContain('Informe o bairro.');
    expect(tela.textContent).not.toContain('O problema foi do nosso lado');
  });

  it('deixa corrigir e enviar de novo depois de um erro do back', async () => {
    preencher();
    marcarConsentimento();
    enviar();
    http
      .expectOne(`${environment.apiUrl}/api/entidades`)
      .flush(
        { status: 400, detail: 'Há campos inválidos.', erros: { bairro: 'Informe o bairro.' } },
        { status: 400, statusText: 'Bad Request' },
      );
    await fixture.whenStable();

    enviar();
    http
      .expectOne(`${environment.apiUrl}/api/entidades`)
      .flush({ id: 2 }, { status: 201, statusText: 'Created' });
    await fixture.whenStable();

    expect(tela.textContent).toContain('Pré-cadastro enviado');
  });
});
