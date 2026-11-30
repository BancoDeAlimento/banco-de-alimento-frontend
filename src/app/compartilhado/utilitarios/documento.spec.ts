import {
  cnpjValido,
  cpfValido,
  documentoValido,
  mensagemDoDocumento,
  normalizarDocumento,
} from './documento';

describe('documento', () => {
  it('tira pontuação e deixa em maiúsculo', () => {
    expect(normalizarDocumento('529.982.247-25')).toBe('52998224725');
    expect(normalizarDocumento('12.abc.345/01de-35')).toBe('12ABC34501DE35');
  });

  it('aceita CPF válido', () => {
    expect(cpfValido('52998224725')).toBe(true);
  });

  it('recusa CPF com dígito errado, sequência repetida ou tamanho errado', () => {
    expect(cpfValido('52998224724')).toBe(false);
    expect(cpfValido('11111111111')).toBe(false);
    expect(cpfValido('1234567890')).toBe(false);
  });

  it('aceita CNPJ numérico válido', () => {
    expect(cnpjValido('11222333000181')).toBe(true);
  });

  it('aceita CNPJ alfanumérico válido', () => {
    expect(cnpjValido('12ABC34501DE35')).toBe(true);
  });

  it('recusa CNPJ com dígito errado ou sequência repetida', () => {
    expect(cnpjValido('11222333000182')).toBe(false);
    expect(cnpjValido('00000000000000')).toBe(false);
  });

  it('considera vazio válido, porque o campo é opcional', () => {
    expect(documentoValido('')).toBe(true);
    expect(documentoValido('   ')).toBe(true);
  });

  it('valida documento com pontuação', () => {
    expect(documentoValido('529.982.247-25')).toBe(true);
    expect(documentoValido('11.222.333/0001-81')).toBe(true);
    expect(documentoValido('12.345.678/0001-00')).toBe(false);
  });

  it('devolve a mensagem certa para cada problema', () => {
    expect(mensagemDoDocumento('')).toBe('');
    expect(mensagemDoDocumento('529.982.247-25')).toBe('');
    expect(mensagemDoDocumento('1234567890')).toContain('11 números');
    expect(mensagemDoDocumento('12345678901')).toContain('não confere');
  });
});
