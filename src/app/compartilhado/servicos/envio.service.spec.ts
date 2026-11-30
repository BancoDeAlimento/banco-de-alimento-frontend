import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import {
  EnvioService,
  ErroDeEnvio,
  errosDeCampo,
  juntarErros,
  mensagemDoErro,
} from './envio.service';

describe('EnvioService', () => {
  let servico: EnvioService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    servico = TestBed.inject(EnvioService);
    http = TestBed.inject(HttpTestingController);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    http.verify();
    vi.restoreAllMocks();
  });

  /** Envia uma entidade e responde com o status e o corpo dados. Devolve o erro que o serviço lançou. */
  async function enviarComErro(status: number, corpo: object): Promise<ErroDeEnvio> {
    const envio = servico.enviar('entidade', {});
    http
      .expectOne(`${environment.apiUrl}/api/entidades`)
      .flush(corpo, { status, statusText: 'Erro' });
    const erro = await envio.catch((e: unknown) => e);
    expect(erro).toBeInstanceOf(ErroDeEnvio);
    return erro as ErroDeEnvio;
  }

  it('devolve o código de exibição do pedido', async () => {
    const envio = servico.enviar('pedido', {});
    http
      .expectOne(`${environment.apiUrl}/api/pedidos`)
      .flush(
        { codigo: 'K7M29QXA', codigoExibicao: 'K7M2-9QXA' },
        { status: 201, statusText: 'Created' },
      );
    expect(await envio).toBe('K7M2-9QXA');
  });

  it('devolve o id da doação', async () => {
    const envio = servico.enviar('doacao', {});
    http
      .expectOne(`${environment.apiUrl}/api/doacoes`)
      .flush({ id: 7 }, { status: 201, statusText: 'Created' });
    expect(await envio).toBe('7');
  });

  it('reconhece documento inválido', async () => {
    const erro = await enviarComErro(400, {
      status: 400,
      detail: 'Documento inválido: confira o CNPJ ou CPF informado.',
    });
    expect(erro.motivo).toBe('documento-invalido');
  });

  it('guarda os erros por campo quando o back recusa a validação', async () => {
    const erro = await enviarComErro(400, {
      status: 400,
      detail: 'Há campos inválidos na requisição.',
      erros: { nome: 'Informe o nome da entidade.' },
    });
    expect(erro.motivo).toBe('dados-invalidos');
    expect(erro.erros).toEqual({ nome: 'Informe o nome da entidade.' });
  });

  it('mantém a mensagem do back quando o 400 não traz campos', async () => {
    const erro = await enviarComErro(400, {
      status: 400,
      detail: 'CPF inválido: deve ter 11 dígitos. Se a pessoa não tiver, deixe em branco.',
    });
    expect(erro.motivo).toBe('dados-invalidos');
    expect(mensagemDoErro(erro).texto).toContain('CPF inválido');
  });

  it('reconhece o limite de tentativas', async () => {
    const erro = await enviarComErro(429, { status: 429 });
    expect(erro.motivo).toBe('muitas-tentativas');
  });

  it('trata erro do servidor como falha nossa', async () => {
    const erro = await enviarComErro(500, { status: 500 });
    expect(erro.motivo).toBe('servidor');
    expect(mensagemDoErro(erro).titulo).toBe('Não conseguimos enviar');
  });
});

describe('errosDeCampo e juntarErros', () => {
  it('traduz os campos da API para os campos da tela e ignora os desconhecidos', () => {
    const erro = new ErroDeEnvio('dados-invalidos', 'Há campos inválidos.', {
      contato: 'Informe um contato.',
      outroCampo: 'ignorado',
    });
    expect(errosDeCampo(erro, { contato: 'telefone' })).toEqual({
      telefone: 'Informe um contato.',
    });
  });

  it('devolve vazio quando o erro não é de validação', () => {
    expect(errosDeCampo(new ErroDeEnvio('servidor'), { contato: 'telefone' })).toEqual({});
    expect(errosDeCampo(new Error('qualquer'), { contato: 'telefone' })).toEqual({});
  });

  it('junta os erros da tela com os do back, dando prioridade aos da tela', () => {
    const locais = { nome: '', telefone: 'Digite o telefone.' };
    const doBack = { nome: 'Informe o nome.', telefone: 'Erro do back.' };
    expect(juntarErros(locais, doBack)).toEqual({
      nome: 'Informe o nome.',
      telefone: 'Digite o telefone.',
    });
  });
});
