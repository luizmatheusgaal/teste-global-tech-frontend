import { HttpErrorResponse } from '@angular/common/http';

import { formatarMensagemErro } from './http-error';

describe('formatarMensagemErro', () => {
  it('returns the fallback message when there is no backend detail', () => {
    expect(formatarMensagemErro('Erro ao incluir pessoa.', new Error('boom'))).toBe(
      'Erro ao incluir pessoa.',
    );
    expect(
      formatarMensagemErro(
        'Erro ao incluir pessoa.',
        new HttpErrorResponse({ error: new ProgressEvent('error'), status: 0 }),
      ),
    ).toBe('Erro ao incluir pessoa.');
  });

  it('appends string backend error messages', () => {
    const err = new HttpErrorResponse({ error: 'Dados inválidos.', status: 400 });
    expect(formatarMensagemErro('Erro ao incluir pessoa.', err)).toBe(
      'Erro ao incluir pessoa: Dados inválidos.',
    );
  });

  it('appends msg, detail, message, or error fields from JSON responses', () => {
    expect(
      formatarMensagemErro(
        'Erro ao incluir pessoa.',
        new HttpErrorResponse({
          error: { msg: 'Data de nascimento não pode ser futura.' },
          status: 400,
        }),
      ),
    ).toBe('Erro ao incluir pessoa: Data de nascimento não pode ser futura.');

    expect(
      formatarMensagemErro(
        'Erro ao incluir pessoa.',
        new HttpErrorResponse({ error: { detail: 'Não autorizado.' }, status: 401 }),
      ),
    ).toBe('Erro ao incluir pessoa: Não autorizado.');

    expect(
      formatarMensagemErro(
        'Erro ao alterar pessoa.',
        new HttpErrorResponse({ error: { message: 'Registro bloqueado.' }, status: 400 }),
      ),
    ).toBe('Erro ao alterar pessoa: Registro bloqueado.');
  });

  it('formats field validation errors and non_field_errors', () => {
    const err = new HttpErrorResponse({
      error: {
        cpf: ['Já existe uma pessoa com este CPF.'],
        non_field_errors: ['Verifique os dados informados.'],
      },
      status: 400,
    });
    expect(formatarMensagemErro('Erro ao incluir pessoa.', err)).toBe(
      'Erro ao incluir pessoa: cpf: Já existe uma pessoa com este CPF.; Verifique os dados informados.',
    );
  });
});
