import { Injectable, signal } from '@angular/core';

/** Valores que a API espera (maiúsculas, com sublinhado). */
const FAIXA_IDADE: Record<string, string> = {
  'ate-11': 'ATE_11',
  '12-17': 'DE_12_A_17',
  '18-59': 'DE_18_A_59',
  '60-mais': 'A_PARTIR_60',
};
const CADUNICO: Record<string, string> = {
  sim: 'SIM',
  nao: 'NAO',
  'nao-sei': 'NAO_SEI',
};

/** Quem escolhe "deixem recado" não informa o nome do ponto de apoio, então vai este texto. */
const CONTATO_POR_RECADO = 'CRAS ou entidade mais próxima';

/**
 * Guarda as respostas do pedido de alimento enquanto a pessoa anda pelos 7 passos.
 * Se a página for recarregada, as respostas se perdem (o passo 7 avisa quando isso acontece).
 */
@Injectable({ providedIn: 'root' })
export class PedidoService {
  readonly nome = signal('');
  readonly idade = signal<string | null>(null);
  readonly pessoas = signal<string | null>(null);
  readonly local = signal('');
  readonly contato = signal<string | null>(null);
  readonly telefone = signal('');
  readonly documento = signal<string | null>(null);
  readonly cadunico = signal<string | null>(null);

  /** Código de atendimento, gerado quando o pedido é enviado. */
  readonly codigo = signal<string | null>(null);

  /** Falta alguma resposta dos passos 1 a 5? (acontece quando a página é recarregada) */
  faltaResposta(): boolean {
    return (
      !this.nome().trim() ||
      !this.idade() ||
      !this.pessoas() ||
      !this.local().trim() ||
      !this.contato()
    );
  }

  /**
   * Monta o corpo do POST /api/pedidos com os nomes e valores que a API pede.
   * O passo 6 (documento) só pergunta se a pessoa tem documento, sem pedir o número,
   * então cpf e nis não são enviados (a API aceita sem eles).
   */
  corpoDoPedido(consentimentoLgpd: boolean) {
    const porRecado = this.contato() === 'recado';
    return {
      nomeOuApelido: this.nome().trim(),
      bairroOuReferencia: this.local().trim(),
      // "5+" vira 5, como a API combina para "5 ou mais".
      numPessoas: this.pessoas() === '5+' ? 5 : Number(this.pessoas()),
      faixaIdade: FAIXA_IDADE[this.idade() ?? ''] ?? null,
      // A API exige contato e tipoContato juntos, ou os dois em branco.
      contato: porRecado ? CONTATO_POR_RECADO : this.telefone(),
      tipoContato: porRecado ? 'RECADO_CRAS_ENTIDADE' : 'TELEFONE',
      cadunico: CADUNICO[this.cadunico() ?? ''] ?? null,
      consentimentoLgpd,
    };
  }
}
