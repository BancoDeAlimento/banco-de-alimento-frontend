import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Aviso } from '../../compartilhado/componentes/aviso';
import { CaixaAceite } from '../../compartilhado/componentes/formulario/caixa-aceite';
import { CampoTexto } from '../../compartilhado/componentes/formulario/campo-texto';
import {
  EnvioService,
  ErroDeEnvio,
  errosDeCampo,
  juntarErros,
  mensagemDoErro,
} from '../../compartilhado/servicos/envio.service';
import { GrupoOpcoes, Opcao } from '../../compartilhado/componentes/formulario/grupo-opcoes';
import { mensagemDoDocumento } from '../../compartilhado/utilitarios/documento';
import { telefoneValido } from '../../compartilhado/utilitarios/telefone';
import { Tela } from '../../compartilhado/componentes/layout/tela';

const SEM_ERROS = {
  tipo: '',
  nome: '',
  documento: '',
  telefone: '',
  bairro: '',
  ano: '',
  descricao: '',
  consentimento: '',
};

type Campo = keyof typeof SEM_ERROS;

/** Valores que a API espera (maiúsculas, com sublinhado). */
const TIPO_ENTIDADE: Record<string, string> = {
  osc: 'OSC',
  'cozinha-solidaria': 'COZINHA_SOLIDARIA',
};

/** Nome do campo na API → campo desta tela, para mostrar o erro do back no lugar certo. */
const CAMPO_DA_API: Record<string, Campo> = {
  tipo: 'tipo',
  nome: 'nome',
  documento: 'documento',
  contato: 'telefone',
  bairro: 'bairro',
  anoInicio: 'ano',
  descricaoAtividades: 'descricao',
  consentimentoLgpd: 'consentimento',
};

/** Tela 07 - Cadastro de entidade */
@Component({
  selector: 'app-cadastro-entidade',
  imports: [Tela, Aviso, CampoTexto, CaixaAceite, GrupoOpcoes, RouterLink],
  template: `
    <app-tela titulo="Cadastro de entidade" voltarPara="/">
      @if (enviado()) {
        <app-aviso tipo="sucesso" titulo="Pré-cadastro enviado. Obrigado!">
          A equipe vai entrar em contato pelo telefone informado para pedir os documentos do edital.
        </app-aviso>
        <div class="acoes">
          <a class="botao botao-principal" routerLink="/">Voltar ao início</a>
        </div>
      } @else {
        <p>
          Primeiro um pré-cadastro rápido. Os documentos do edital você envia depois, quando a
          equipe entrar em contato.
        </p>

        <form class="formulario" novalidate (submit)="enviar($event)">
          <div class="agrupado">
            <p id="rotulo-tipo" class="rotulo">Tipo de entidade</p>
            <app-grupo-opcoes nome="tipo" rotuloId="rotulo-tipo" [opcoes]="opcoesTipo" [(valor)]="tipo" />
            @if (erros().tipo) {
              <p class="erro">{{ erros().tipo }}</p>
            }
          </div>

          <app-campo-texto
            campoId="nome"
            rotulo="Nome da entidade"
            [obrigatorio]="true"
            placeholder="Nome completo"
            [(valor)]="nome"
            [erro]="erros().nome"
          />
          <app-campo-texto
            campoId="documento"
            rotulo="CNPJ ou CPF"
            placeholder="Pode deixar em branco"
            [(valor)]="documento"
            [erro]="erros().documento"
          />
          <app-campo-texto
            campoId="telefone"
            rotulo="Telefone ou WhatsApp"
            tipo="tel"
            [obrigatorio]="true"
            placeholder="(81) 90000-0000"
            [(valor)]="telefone"
            [erro]="erros().telefone"
          />
          <app-campo-texto
            campoId="bairro"
            rotulo="Bairro"
            [obrigatorio]="true"
            placeholder="Bairro onde funciona"
            [(valor)]="bairro"
            [erro]="erros().bairro"
          />
          <app-campo-texto
            campoId="ano"
            rotulo="Ano de início"
            [obrigatorio]="true"
            placeholder="Ex.: 2018"
            [(valor)]="ano"
            [erro]="erros().ano"
          />
          <app-campo-texto
            campoId="descricao"
            rotulo="O que a entidade faz e quem ela atende"
            dica="Conte também a situação das pessoas atendidas."
            [linhas]="4"
            [obrigatorio]="true"
            placeholder="Conte em poucas linhas"
            [(valor)]="descricao"
            [erro]="erros().descricao"
          />

          <app-aviso>Você pode usar o e-mail que preferir. Não é obrigatório ter conta Google.</app-aviso>

          <app-caixa-aceite
            campoId="consentimento"
            [(valor)]="consentimento"
            [erro]="erros().consentimento"
          >
            Concordo que o Banco de Alimentos do Recife use os dados da entidade para entrar em
            contato e analisar este pré-cadastro.
          </app-caixa-aceite>

          @if (temErros()) {
            <app-aviso tipo="erro" titulo="Falta preencher alguns campos">
              Veja as mensagens em vermelho, corrija e toque de novo em "Enviar pré-cadastro".
            </app-aviso>
          }

          @if (erroEnvio(); as erro) {
            <app-aviso tipo="erro" [titulo]="erro.titulo">{{ erro.texto }}</app-aviso>
          }

          <button type="submit" class="botao botao-principal" [disabled]="enviando()">
            {{ enviando() ? 'Enviando...' : erroEnvio() ? 'Tentar de novo' : 'Enviar pré-cadastro' }}
          </button>
        </form>
      }
    </app-tela>
  `,
})
export class CadastroEntidade {
  private readonly envio = inject(EnvioService);

  protected readonly opcoesTipo: Opcao[] = [
    { valor: 'osc', texto: 'OSC' },
    { valor: 'cozinha-solidaria', texto: 'Cozinha Solidária' },
  ];

  protected readonly tipo = signal<string | null>(null);
  protected readonly nome = signal('');
  protected readonly documento = signal('');
  protected readonly telefone = signal('');
  protected readonly bairro = signal('');
  protected readonly ano = signal('');
  protected readonly descricao = signal('');
  protected readonly consentimento = signal(false);

  private readonly tentou = signal(false);
  protected readonly enviando = signal(false);
  protected readonly enviado = signal(false);
  protected readonly erroEnvio = signal<{ titulo: string; texto: string } | null>(null);

  /** Erros que o back devolveu no último envio, já no nome dos campos desta tela. */
  private readonly errosDoBack = signal<Partial<Record<Campo, string>>>({});

  /** Mensagens de erro de cada campo. Só aparecem depois da primeira tentativa de enviar. */
  protected readonly erros = computed(() =>
    juntarErros(this.tentou() ? this.validar() : SEM_ERROS, this.errosDoBack()),
  );
  protected readonly temErros = computed(() => Object.values(this.erros()).some(Boolean));

  private validar() {
    const ano = Number(this.ano());
    const anoOk = /^\d{4}$/.test(this.ano().trim()) && ano >= 1900 && ano <= new Date().getFullYear();

    return {
      tipo: this.tipo() ? '' : 'Escolha o tipo da entidade.',
      nome: this.nome().trim() ? '' : 'Escreva o nome da entidade.',
      documento: mensagemDoDocumento(this.documento()),
      telefone: telefoneValido(this.telefone())
        ? ''
        : 'Digite o telefone com DDD. Exemplo: (81) 90000-0000',
      bairro: this.bairro().trim() ? '' : 'Diga o bairro onde a entidade funciona.',
      ano: anoOk ? '' : 'Digite o ano com 4 números. Exemplo: 2018',
      descricao: this.descricao().trim() ? '' : 'Conte em poucas linhas o que a entidade faz.',
      consentimento: this.consentimento()
        ? ''
        : 'Marque a caixa para concordar com o uso dos dados e enviar o cadastro.',
    };
  }

  protected async enviar(evento: Event): Promise<void> {
    evento.preventDefault();
    this.tentou.set(true);
    this.errosDoBack.set({});
    // Só os erros da própria tela bloqueiam o envio. Os do back só aparecem depois dele.
    if (Object.values(this.validar()).some(Boolean)) return;

    this.erroEnvio.set(null);
    this.enviando.set(true);
    try {
      await this.envio.enviar('entidade', {
        nome: this.nome(),
        tipo: TIPO_ENTIDADE[this.tipo()!],
        documento: this.documento() || null,
        contato: this.telefone(),
        bairro: this.bairro(),
        anoInicio: Number(this.ano()),
        descricaoAtividades: this.descricao(),
        consentimentoLgpd: this.consentimento(),
      });
      this.enviado.set(true);
    } catch (erro) {
      const doBack = errosDeCampo(erro, CAMPO_DA_API);
      if (erro instanceof ErroDeEnvio && erro.motivo === 'documento-invalido') {
        this.errosDoBack.set({
          documento: 'Esse CPF ou CNPJ não confere. Confira os números ou deixe em branco.',
        });
      } else if (Object.keys(doBack).length > 0) {
        this.errosDoBack.set(doBack);
      } else {
        this.erroEnvio.set(mensagemDoErro(erro));
      }
    } finally {
      this.enviando.set(false);
    }
  }
}
