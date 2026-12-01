import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';

import { PessoaForm } from './pessoa-form';
import { PessoaService } from '../pessoa.service';
import { Pessoa } from '../pessoa.model';

describe('PessoaForm', () => {
  let fixture: ComponentFixture<PessoaForm>;
  let component: PessoaForm;
  let el: HTMLElement;
  let serviceMock: {
    incluir: ReturnType<typeof vi.fn>;
    pesquisar: ReturnType<typeof vi.fn>;
    alterar: ReturnType<typeof vi.fn>;
    excluir: ReturnType<typeof vi.fn>;
    calcularPesoIdeal: ReturnType<typeof vi.fn>;
  };

  const pessoa: Pessoa = {
    nome: 'Maria',
    data_nasc: '1995-02-20',
    cpf: '98765432100',
    sexo: 'F',
    altura: 1.65,
    peso: 60,
  };

  function botao(texto: string): HTMLButtonElement {
    const botoes = Array.from(el.querySelectorAll('button'));
    return botoes.find((b) => b.textContent?.trim() === texto) as HTMLButtonElement;
  }

  function preencherFormulario(p: Pessoa) {
    component.form.setValue({
      nome: p.nome,
      data_nasc: p.data_nasc,
      cpf: p.cpf,
      sexo: p.sexo,
      altura: p.altura,
      peso: p.peso,
    });
  }

  beforeEach(async () => {
    serviceMock = {
      incluir: vi.fn(),
      pesquisar: vi.fn(),
      alterar: vi.fn(),
      excluir: vi.fn(),
      calcularPesoIdeal: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [PessoaForm],
      providers: [{ provide: PessoaService, useValue: serviceMock }],
    }).compileComponents();

    fixture = TestBed.createComponent(PessoaForm);
    component = fixture.componentInstance;
    el = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('deve mostrar os campos da pessoa', () => {
    expect(el.querySelector('#nome')).toBeTruthy();
    expect(el.querySelector('#data_nasc')).toBeTruthy();
    expect(el.querySelector('#cpf')).toBeTruthy();
    expect(el.querySelector('#sexo')).toBeTruthy();
    expect(el.querySelector('#altura')).toBeTruthy();
    expect(el.querySelector('#peso')).toBeTruthy();
  });

  it('deve mostrar os botoes Incluir, Alterar, Excluir e Pesquisar', () => {
    expect(botao('Incluir')).toBeTruthy();
    expect(botao('Alterar')).toBeTruthy();
    expect(botao('Excluir')).toBeTruthy();
    expect(botao('Pesquisar')).toBeTruthy();
  });

  it('nao deve chamar o server se o formulario estiver invalido', async () => {
    botao('Incluir').click();
    await fixture.whenStable();

    expect(serviceMock.incluir).not.toHaveBeenCalled();
    expect(el.textContent).toContain('Preencha todos os campos');
  });

  it('nao deve incluir se a altura for maior que 3', async () => {
    preencherFormulario({ ...pessoa, altura: 3.01 });

    botao('Incluir').click();
    await fixture.whenStable();

    expect(component.form.controls.altura.hasError('max')).toBe(true);
    expect(serviceMock.incluir).not.toHaveBeenCalled();
    expect(el.textContent).toContain('Altura não pode ser maior que 3 m');
  });

  it('nao deve incluir se o peso for maior que 500', async () => {
    preencherFormulario({ ...pessoa, peso: 500.1 });

    botao('Incluir').click();
    await fixture.whenStable();

    expect(component.form.controls.peso.hasError('max')).toBe(true);
    expect(serviceMock.incluir).not.toHaveBeenCalled();
    expect(el.textContent).toContain('Peso não pode ser maior que 500 kg');
  });

  it('deve permitir incluir quando o peso for igual a 500', async () => {
    const pessoaPesoMaximo: Pessoa = { ...pessoa, peso: 500 };
    serviceMock.incluir.mockReturnValue(of({ ...pessoaPesoMaximo, id: 1 }));
    preencherFormulario(pessoaPesoMaximo);

    botao('Incluir').click();
    await fixture.whenStable();

    expect(serviceMock.incluir).toHaveBeenCalledWith(pessoaPesoMaximo);
    expect(el.textContent).toContain('Pessoa incluída com sucesso');
  });

  it('deve mostrar erros explicitos separados quando houver mais de um campo invalido', async () => {
    preencherFormulario({ ...pessoa, cpf: '123', nome: '' });

    botao('Incluir').click();
    await fixture.whenStable();

    const itens = Array.from(el.querySelectorAll('.lista-erros li')).map((li) =>
      li.textContent?.trim(),
    );
    expect(itens).toEqual(['Nome é obrigatório', 'CPF deve conter 11 dígitos numéricos']);
  });

  it('deve permitir incluir quando a altura for igual a 3', async () => {
    const pessoaAlturaMaxima: Pessoa = { ...pessoa, altura: 3 };
    serviceMock.incluir.mockReturnValue(of({ ...pessoaAlturaMaxima, id: 1 }));
    preencherFormulario(pessoaAlturaMaxima);

    botao('Incluir').click();
    await fixture.whenStable();

    expect(serviceMock.incluir).toHaveBeenCalledWith(pessoaAlturaMaxima);
    expect(el.textContent).toContain('Pessoa incluída com sucesso');
  });

  it('deve incluir a pessoa e mostrar mensagem de sucesso', async () => {
    serviceMock.incluir.mockReturnValue(of({ ...pessoa, id: 1 }));
    preencherFormulario(pessoa);

    botao('Incluir').click();
    await fixture.whenStable();

    expect(serviceMock.incluir).toHaveBeenCalledWith(pessoa);
    expect(el.textContent).toContain('Pessoa incluída com sucesso');
    expect(component.form.value.nome).toBeFalsy();
  });

  it('deve mostrar mensagem de erro quando o server falhar', async () => {
    serviceMock.incluir.mockReturnValue(throwError(() => new Error('erro')));
    preencherFormulario(pessoa);

    botao('Incluir').click();
    await fixture.whenStable();

    expect(el.textContent).toContain('Erro ao incluir pessoa');
  });

  it('deve incluir a mensagem de erro retornada pelo backend', async () => {
    serviceMock.incluir.mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            error: { cpf: ['CPF já cadastrado.'] },
            status: 400,
          }),
      ),
    );
    preencherFormulario(pessoa);

    botao('Incluir').click();
    await fixture.whenStable();

    expect(el.textContent).toContain('Erro ao incluir pessoa: cpf: CPF já cadastrado.');
  });

  it('deve ignorar cliques rapidos em Incluir enquanto a requisicao estiver em andamento', async () => {
    const resposta$ = new Subject<Pessoa>();
    serviceMock.incluir.mockReturnValue(resposta$);
    preencherFormulario(pessoa);

    botao('Incluir').click();
    await fixture.whenStable();

    expect(botao('Incluir').disabled).toBe(true);
    component.incluir();
    expect(serviceMock.incluir).toHaveBeenCalledTimes(1);

    resposta$.next({ ...pessoa, id: 1 });
    resposta$.complete();
    await fixture.whenStable();

    expect(botao('Incluir').disabled).toBe(false);
  });

  it('deve cancelar pesquisa anterior quando Pesquisar for clicado novamente', async () => {
    const primeira$ = new Subject<Pessoa[]>();
    const segunda$ = new Subject<Pessoa[]>();
    serviceMock.pesquisar.mockReturnValueOnce(primeira$).mockReturnValueOnce(segunda$);

    component.form.controls.nome.setValue('Maria');
    botao('Pesquisar').click();

    component.form.controls.nome.setValue('João');
    botao('Pesquisar').click();

    const joao: Pessoa = { ...pessoa, id: 2, nome: 'João' };
    segunda$.next([joao]);
    segunda$.complete();
    primeira$.next([{ ...pessoa, id: 1, nome: 'Maria' }]);
    primeira$.complete();
    await fixture.whenStable();

    expect(component.resultados()).toEqual([joao]);
  });

  describe('Pesquisar, Alterar e Excluir', () => {
    const pessoaSalva: Pessoa = { ...pessoa, id: 7 };

    async function pesquisarESelecionar() {
      serviceMock.pesquisar.mockReturnValue(of([pessoaSalva]));
      component.form.controls.nome.setValue('Maria');
      botao('Pesquisar').click();
      await fixture.whenStable();
      (el.querySelector('table tbody tr') as HTMLElement).click();
      await fixture.whenStable();
    }

    it('Alterar e Excluir devem comecar desabilitados', () => {
      expect(botao('Alterar').disabled).toBe(true);
      expect(botao('Excluir').disabled).toBe(true);
    });

    it('deve pesquisar pelo nome e cpf e listar o resultado', async () => {
      serviceMock.pesquisar.mockReturnValue(of([pessoaSalva]));
      component.form.controls.nome.setValue('Maria');

      botao('Pesquisar').click();
      await fixture.whenStable();

      expect(serviceMock.pesquisar).toHaveBeenCalledWith({ nome: 'Maria', cpf: '' });
      expect(component.form.controls.nome.value).toBe('');
      expect(el.querySelectorAll('table tbody tr').length).toBe(1);
      expect(el.querySelector('table tbody')?.textContent).toContain('98765432100');
    });

    it('deve avisar quando nao encontrar ninguem', async () => {
      serviceMock.pesquisar.mockReturnValue(of([]));

      botao('Pesquisar').click();
      await fixture.whenStable();

      expect(el.textContent).toContain('Nenhuma pessoa encontrada');
    });

    it('ao selecionar uma pessoa deve preencher o formulario e habilitar Alterar e Excluir', async () => {
      await pesquisarESelecionar();

      expect(component.form.getRawValue()).toEqual(pessoa);
      expect(botao('Alterar').disabled).toBe(false);
      expect(botao('Excluir').disabled).toBe(false);
    });

    it('deve alterar a pessoa selecionada', async () => {
      await pesquisarESelecionar();
      serviceMock.alterar.mockReturnValue(of({ ...pessoaSalva, peso: 62 }));
      component.form.controls.peso.setValue(62);

      botao('Alterar').click();
      await fixture.whenStable();

      expect(serviceMock.alterar).toHaveBeenCalledWith({ ...pessoaSalva, peso: 62 });
      expect(component.form.controls.nome.value).toBe('Maria');
      expect(el.textContent).toContain('Pessoa alterada com sucesso');
    });

    it('deve excluir a pessoa selecionada e desabilitar os botoes de novo', async () => {
      await pesquisarESelecionar();
      serviceMock.excluir.mockReturnValue(of(null));
      vi.spyOn(window, 'confirm').mockReturnValue(true);

      botao('Excluir').click();
      await fixture.whenStable();

      expect(serviceMock.excluir).toHaveBeenCalledWith(7);
      expect(el.textContent).toContain('Pessoa excluída com sucesso');
      expect(el.querySelectorAll('table tbody tr').length).toBe(0);
      expect(botao('Alterar').disabled).toBe(true);
      expect(botao('Excluir').disabled).toBe(true);
    });

    it('nao deve excluir se o usuario cancelar a confirmacao', async () => {
      await pesquisarESelecionar();
      vi.spyOn(window, 'confirm').mockReturnValue(false);

      botao('Excluir').click();

      expect(serviceMock.excluir).not.toHaveBeenCalled();
    });

    it('botao Peso Ideal deve comecar desabilitado', () => {
      expect(botao('Peso Ideal').disabled).toBe(true);
    });

    it('deve calcular o peso ideal no server e mostrar em uma popup', async () => {
      await pesquisarESelecionar();
      serviceMock.calcularPesoIdeal.mockReturnValue(of({ peso_ideal: 57.765 }));

      botao('Peso Ideal').click();
      await fixture.whenStable();

      expect(serviceMock.calcularPesoIdeal).toHaveBeenCalledWith(7);
      expect(component.form.controls.nome.value).toBe('Maria');
      const popup = el.querySelector('.popup');
      expect(popup).toBeTruthy();
      expect(popup?.textContent).toContain('Maria');
      expect(popup?.textContent).toContain('57.77');
    });

    it('deve fechar a popup do peso ideal', async () => {
      await pesquisarESelecionar();
      serviceMock.calcularPesoIdeal.mockReturnValue(of({ peso_ideal: 57.765 }));
      botao('Peso Ideal').click();
      await fixture.whenStable();

      botao('Fechar').click();
      await fixture.whenStable();

      expect(el.querySelector('.popup')).toBeNull();
    });
  });
});
