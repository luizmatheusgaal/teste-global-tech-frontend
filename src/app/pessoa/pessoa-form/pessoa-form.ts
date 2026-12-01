import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { catchError, EMPTY, exhaustMap, finalize, Observable, Subject, switchMap, tap } from 'rxjs';

import { PessoaService } from '../pessoa.service';
import { Pessoa } from '../pessoa.model';
import { formatarMensagemErro } from '../../shared/http-error';

@Component({
  selector: 'app-pessoa-form',
  imports: [ReactiveFormsModule],
  templateUrl: './pessoa-form.html',
  styleUrl: './pessoa-form.css',
})
export class PessoaForm {
  private fb = inject(FormBuilder);
  private pessoaService = inject(PessoaService);
  private destroyRef = inject(DestroyRef);

  private acaoMutacao$ = new Subject<() => Observable<unknown>>();
  private pesquisar$ = new Subject<{ nome: string; cpf: string }>();

  form = this.fb.nonNullable.group({
    nome: ['', Validators.required],
    data_nasc: ['', Validators.required],
    cpf: ['', [Validators.required, Validators.pattern(/^\d{11}$/)]],
    sexo: ['M' as 'M' | 'F', Validators.required],
    altura: [0, [Validators.required, Validators.min(0.01), Validators.max(3)]],
    peso: [0, [Validators.required, Validators.min(0.01), Validators.max(500)]],
  });

  mensagem = signal('');
  erro = signal(false);
  errosValidacao = signal<string[]>([]);
  resultados = signal<Pessoa[]>([]);
  selecionada = signal<Pessoa | null>(null);
  pesoIdeal = signal<number | null>(null);
  carregando = signal(false);

  constructor() {
    this.acaoMutacao$
      .pipe(
        exhaustMap((executar) => {
          this.carregando.set(true);
          return executar().pipe(
            finalize(() => this.carregando.set(false)),
            catchError(() => EMPTY),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe();

    this.pesquisar$
      .pipe(
        switchMap((filtro) => {
          this.carregando.set(true);
          return this.pessoaService.pesquisar(filtro).pipe(
            tap({
              next: (lista) => {
                this.resultados.set(lista);
                this.selecionada.set(null);
                if (lista.length === 0) {
                  this.mostrarErro('Nenhuma pessoa encontrada.');
                } else {
                  this.errosValidacao.set([]);
                  this.mensagem.set('');
                }
              },
              error: (err) =>
                this.mostrarErro(formatarMensagemErro('Erro ao pesquisar pessoas.', err)),
            }),
            finalize(() => this.carregando.set(false)),
            catchError(() => EMPTY),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe();
  }

  incluir() {
    if (this.form.invalid) {
      this.mostrarErrosValidacao();
      return;
    }

    const pessoa: Pessoa = this.form.getRawValue();
    this.acaoMutacao$.next(() =>
      this.pessoaService.incluir(pessoa).pipe(
        tap({
          next: () => {
            this.mostrarSucesso('Pessoa incluída com sucesso!');
            this.limpar();
          },
          error: (err) => this.mostrarErro(formatarMensagemErro('Erro ao incluir pessoa.', err)),
        }),
      ),
    );
  }

  pesquisar() {
    const filtro = {
      nome: this.form.controls.nome.value,
      cpf: this.form.controls.cpf.value,
    };
    this.limpar();
    this.pesquisar$.next(filtro);
  }

  selecionar(pessoa: Pessoa) {
    this.selecionada.set(pessoa);
    this.form.setValue({
      nome: pessoa.nome,
      data_nasc: pessoa.data_nasc,
      cpf: pessoa.cpf,
      sexo: pessoa.sexo,
      altura: pessoa.altura,
      peso: pessoa.peso,
    });
  }

  alterar() {
    const selecionada = this.selecionada();
    if (!selecionada) {
      return;
    }
    if (this.form.invalid) {
      this.mostrarErrosValidacao();
      return;
    }

    const pessoa: Pessoa = { ...this.form.getRawValue(), id: selecionada.id };
    this.acaoMutacao$.next(() =>
      this.pessoaService.alterar(pessoa).pipe(
        tap({
          next: (atualizada) => {
            this.selecionada.set(atualizada);
            this.resultados.update((lista) =>
              lista.map((p) => (p.id === atualizada.id ? atualizada : p)),
            );
            this.mostrarSucesso('Pessoa alterada com sucesso!');
          },
          error: (err) => this.mostrarErro(formatarMensagemErro('Erro ao alterar pessoa.', err)),
        }),
      ),
    );
  }

  excluir() {
    const selecionada = this.selecionada();
    if (!selecionada?.id) {
      return;
    }
    if (!confirm('Deseja realmente excluir ' + selecionada.nome + '?')) {
      return;
    }

    const id = selecionada.id;
    this.acaoMutacao$.next(() =>
      this.pessoaService.excluir(id).pipe(
        tap({
          next: () => {
            this.resultados.update((lista) => lista.filter((p) => p.id !== id));
            this.limpar();
            this.mostrarSucesso('Pessoa excluída com sucesso!');
          },
          error: (err) => this.mostrarErro(formatarMensagemErro('Erro ao excluir pessoa.', err)),
        }),
      ),
    );
  }

  calcularPesoIdeal() {
    const selecionada = this.selecionada();
    if (!selecionada?.id) {
      return;
    }

    const id = selecionada.id;
    this.acaoMutacao$.next(() =>
      this.pessoaService.calcularPesoIdeal(id).pipe(
        tap({
          next: (resp) => this.pesoIdeal.set(resp.peso_ideal),
          error: (err) => this.mostrarErro(formatarMensagemErro('Erro ao calcular o peso ideal.', err)),
        }),
      ),
    );
  }

  fecharPopup() {
    this.pesoIdeal.set(null);
  }

  limpar() {
    this.form.reset();
    this.selecionada.set(null);
  }

  private mostrarSucesso(texto: string) {
    this.erro.set(false);
    this.errosValidacao.set([]);
    this.mensagem.set(texto);
  }

  private mostrarErro(texto: string, detalhes: string[] = []) {
    this.erro.set(true);
    this.errosValidacao.set(detalhes);
    this.mensagem.set(texto);
  }

  private mostrarErrosValidacao() {
    const erros = this.coletarErrosFormulario();
    if (erros.length === 0) {
      this.mostrarErro('Preencha todos os campos corretamente.');
    } else if (erros.length === 1) {
      this.mostrarErro(`Preencha todos os campos corretamente: ${erros[0]}.`);
    } else {
      this.mostrarErro('Preencha todos os campos corretamente:', erros);
    }
  }

  private coletarErrosFormulario(): string[] {
    const erros: string[] = [];
    const c = this.form.controls;

    const regras: Array<{
      control: { hasError: (err: string) => boolean };
      mensagens: Array<[string, string]>;
    }> = [
      { control: c.nome, mensagens: [['required', 'Nome é obrigatório']] },
      { control: c.data_nasc, mensagens: [['required', 'Data de nascimento é obrigatória']] },
      {
        control: c.cpf,
        mensagens: [
          ['required', 'CPF é obrigatório'],
          ['pattern', 'CPF deve conter 11 dígitos numéricos'],
        ],
      },
      { control: c.sexo, mensagens: [['required', 'Sexo é obrigatório']] },
      {
        control: c.altura,
        mensagens: [
          ['required', 'Altura é obrigatória'],
          ['min', 'Altura deve ser maior que 0'],
          ['max', 'Altura não pode ser maior que 3 m'],
        ],
      },
      {
        control: c.peso,
        mensagens: [
          ['required', 'Peso é obrigatório'],
          ['min', 'Peso deve ser maior que 0'],
          ['max', 'Peso não pode ser maior que 500 kg'],
        ],
      },
    ];

    for (const { control, mensagens } of regras) {
      for (const [erro, texto] of mensagens) {
        if (control.hasError(erro)) {
          erros.push(texto);
          break;
        }
      }
    }

    return erros;
  }
}
