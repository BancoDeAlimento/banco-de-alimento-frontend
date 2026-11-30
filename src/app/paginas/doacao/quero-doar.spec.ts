import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { environment } from '../../../environments/environment';
import { QueroDoar } from './quero-doar';

describe('QueroDoar', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QueroDoar],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  it('mostra o título', async () => {
    const fixture = TestBed.createComponent(QueroDoar);
    await fixture.whenStable();
    const tela = fixture.nativeElement as HTMLElement;
    expect(tela.querySelector('h1')?.textContent).toContain('Quero doar');
  });

  it('explica o que falta quando tenta enviar com o formulário vazio', async () => {
    const fixture = TestBed.createComponent(QueroDoar);
    await fixture.whenStable();
    const tela = fixture.nativeElement as HTMLElement;

    tela.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    await fixture.whenStable();

    expect(tela.textContent).toContain('Falta preencher alguns campos');
    expect(tela.textContent).toContain('Escolha quem está doando.');
    expect(tela.textContent).toContain('Marque a caixa para concordar');
  });

  it('só envia depois de marcar o consentimento e manda o valor marcado', async () => {
    const fixture = TestBed.createComponent(QueroDoar);
    await fixture.whenStable();
    const tela = fixture.nativeElement as HTMLElement;
    const http = TestBed.inject(HttpTestingController);

    const digitar = (id: string, texto: string) => {
      const campo = tela.querySelector<HTMLInputElement | HTMLTextAreaElement>(`#${id}`)!;
      campo.value = texto;
      campo.dispatchEvent(new Event('input'));
    };
    const radios = tela.querySelectorAll<HTMLInputElement>('input[type="radio"]');
    radios[0].click(); // Pessoa
    radios[3].click(); // Eu levo até o Banco
    digitar('nome', 'Maria da Silva');
    digitar('telefone', '81999990000');
    digitar('oque', '20 kg de arroz');
    tela.querySelector<HTMLInputElement>('#consentimento')!.click();
    tela.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();

    const requisicao = http.expectOne(`${environment.apiUrl}/api/doacoes`);
    expect(requisicao.request.body).toMatchObject({
      nomeDoador: 'Maria da Silva',
      tipoDoador: 'PESSOA_FISICA',
      formaEntrega: 'LEVA_AO_BANCO',
      consentimentoLgpd: true,
    });
    requisicao.flush({ id: 1 }, { status: 201, statusText: 'Created' });
    await fixture.whenStable();

    expect(tela.textContent).toContain('Oferta enviada. Obrigado!');
    http.verify();
  });
});
