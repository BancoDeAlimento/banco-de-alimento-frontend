import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Aviso } from '../../compartilhado/componentes/aviso';
import { CaixaAceite } from '../../compartilhado/componentes/formulario/caixa-aceite';
import { EnvioService, mensagemDoErro } from '../../compartilhado/servicos/envio.service';
import { GrupoOpcoes, Opcao } from '../../compartilhado/componentes/formulario/grupo-opcoes';
import { PassoLayout } from './passo-layout';
import { PedidoService } from './pedido.service';

/** Tela 05.7 - Você já está no CadÚnico? É o último passo: envia o pedido. */
@Component({
  selector: 'app-passo-7-cadunico',
  imports: [PassoLayout, GrupoOpcoes, Aviso, CaixaAceite],
  template: `
    <app-passo-layout
      [passo]="7"
      [titulo]="titulo"
      [textoParaOuvir]="textoParaOuvir"
      voltarPara="/pedir-alimento/passo-6"
      textoContinuar="Enviar pedido"
      [ocupado]="enviando()"
      (continuar)="enviar()"
    >
      <app-grupo-opcoes nome="cadunico" [opcoes]="opcoes" [(valor)]="cadunico" />
      @if (erroOpcao()) {
        <p class="erro">{{ erroOpcao() }}</p>
      }

      @if (cadunico() === 'nao' || cadunico() === 'nao-sei') {
        <app-aviso>{{ avisoCras }}</app-aviso>
      }

      <app-caixa-aceite
        campoId="consentimento"
        [(valor)]="consentimento"
        [erro]="erroConsentimento()"
      >
        {{ textoConsentimento }}
      </app-caixa-aceite>

      @if (respostasPerdidas()) {
        <app-aviso
          tipo="erro"
          titulo="Faltam respostas do começo do pedido"
          acao="Recomeçar o pedido"
          (acionar)="recomecar()"
        >
          Isso acontece quando a página é recarregada. Responda de novo desde o passo 1, é rápido.
        </app-aviso>
      }

      @if (erroEnvio(); as erro) {
        <app-aviso tipo="erro" [titulo]="erro.titulo" acao="Tentar de novo" (acionar)="enviar()">
          {{ erro.texto }}
        </app-aviso>
      }
    </app-passo-layout>
  `,
})
export class Passo7Cadunico {
  private readonly router = inject(Router);
  private readonly pedido = inject(PedidoService);
  private readonly envio = inject(EnvioService);

  protected readonly titulo = 'Você já está no CadÚnico?';
  protected readonly avisoCras = 'Se não estiver, o CRAS ajuda a fazer depois. Isso não impede o pedido.';
  protected readonly textoConsentimento =
    'Concordo que o Banco de Alimentos do Recife use os meus dados para atender este pedido.';
  protected readonly opcoes: Opcao[] = [
    { valor: 'sim', texto: 'Sim' },
    { valor: 'nao', texto: 'Não' },
    { valor: 'nao-sei', texto: 'Não sei' },
  ];
  protected readonly textoParaOuvir = `${this.titulo} ${this.opcoes.map((o) => o.texto).join('. ')}. Para enviar, marque a caixa: ${this.textoConsentimento}`;

  protected readonly cadunico = this.pedido.cadunico;
  protected readonly consentimento = signal(false);

  private readonly tentou = signal(false);
  protected readonly enviando = signal(false);
  protected readonly respostasPerdidas = signal(false);
  protected readonly erroEnvio = signal<{ titulo: string; texto: string } | null>(null);

  protected readonly erroOpcao = computed(() =>
    this.tentou() && !this.cadunico() ? 'Escolha uma das opções para enviar o pedido.' : '',
  );

  protected readonly erroConsentimento = computed(() =>
    this.tentou() && !this.consentimento()
      ? 'Marque a caixa para concordar com o uso dos seus dados e enviar o pedido.'
      : '',
  );

  protected async enviar(): Promise<void> {
    this.tentou.set(true);
    if (this.erroOpcao() || this.erroConsentimento()) return;

    this.respostasPerdidas.set(this.pedido.faltaResposta());
    if (this.respostasPerdidas()) return;

    this.erroEnvio.set(null);
    this.enviando.set(true);
    try {
      const codigo = await this.envio.enviar('pedido', this.pedido.corpoDoPedido(this.consentimento()));
      this.pedido.codigo.set(codigo);
      await this.router.navigate(['/pedido-enviado']);
    } catch (erro) {
      this.erroEnvio.set(mensagemDoErro(erro));
    } finally {
      this.enviando.set(false);
    }
  }

  protected recomecar(): void {
    void this.router.navigate(['/pedir-alimento/passo-1']);
  }
}
