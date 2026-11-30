import { TestBed } from '@angular/core/testing';
import { PedidoService } from './pedido.service';

describe('PedidoService', () => {
  function preencher(): PedidoService {
    const pedido = TestBed.inject(PedidoService);
    pedido.nome.set('  Zé  ');
    pedido.idade.set('18-59');
    pedido.pessoas.set('4');
    pedido.local.set(' Perto do mercado do Ibura ');
    pedido.contato.set('telefone');
    pedido.telefone.set('(81) 99999-0000');
    pedido.documento.set('nenhum');
    pedido.cadunico.set('nao-sei');
    return pedido;
  }

  it('monta o corpo com os nomes e valores que a API espera', () => {
    expect(preencher().corpoDoPedido(true)).toEqual({
      nomeOuApelido: 'Zé',
      bairroOuReferencia: 'Perto do mercado do Ibura',
      numPessoas: 4,
      faixaIdade: 'DE_18_A_59',
      contato: '(81) 99999-0000',
      tipoContato: 'TELEFONE',
      cadunico: 'NAO_SEI',
      consentimentoLgpd: true,
    });
  });

  it('manda 5 quando a pessoa escolhe "5+"', () => {
    const pedido = preencher();
    pedido.pessoas.set('5+');
    expect(pedido.corpoDoPedido(true).numPessoas).toBe(5);
  });

  it('traduz todas as faixas de idade', () => {
    const pedido = preencher();
    const esperado: Record<string, string> = {
      'ate-11': 'ATE_11',
      '12-17': 'DE_12_A_17',
      '18-59': 'DE_18_A_59',
      '60-mais': 'A_PARTIR_60',
    };
    for (const [tela, api] of Object.entries(esperado)) {
      pedido.idade.set(tela);
      expect(pedido.corpoDoPedido(true).faixaIdade).toBe(api);
    }
  });

  it('manda contato e tipo juntos quando a pessoa pede recado no CRAS', () => {
    const pedido = preencher();
    pedido.contato.set('recado');
    pedido.telefone.set('');
    const corpo = pedido.corpoDoPedido(true);
    expect(corpo.tipoContato).toBe('RECADO_CRAS_ENTIDADE');
    expect(corpo.contato).toBeTruthy();
  });

  it('não manda cpf nem nis, porque o passo 6 não pede o número', () => {
    const corpo = preencher().corpoDoPedido(true) as Record<string, unknown>;
    expect(corpo['cpf']).toBeUndefined();
    expect(corpo['nis']).toBeUndefined();
  });

  it('repassa o consentimento como está', () => {
    expect(preencher().corpoDoPedido(false).consentimentoLgpd).toBe(false);
  });
});
