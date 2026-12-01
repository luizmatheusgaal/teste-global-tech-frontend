import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';

import { PessoaService } from './pessoa.service';
import { Pessoa } from './pessoa.model';

describe('PessoaService', () => {
  let service: PessoaService;
  let httpMock: HttpTestingController;
  const url = 'http://localhost:8000/api/pessoas/';

  const pessoa: Pessoa = {
    nome: 'Joao',
    data_nasc: '1990-05-10',
    cpf: '12345678900',
    sexo: 'M',
    altura: 1.8,
    peso: 80,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(PessoaService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('deve incluir uma pessoa com POST', () => {
    service.incluir(pessoa).subscribe((resp) => {
      expect(resp.id).toBe(1);
    });

    const req = httpMock.expectOne(url);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(pessoa);
    req.flush({ ...pessoa, id: 1 });
  });

  it('deve pesquisar pessoas pelo nome e cpf com GET', () => {
    service.pesquisar({ nome: 'Joao', cpf: '' }).subscribe((lista) => {
      expect(lista.length).toBe(1);
    });

    const req = httpMock.expectOne((r) => r.url === url);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('nome')).toBe('Joao');
    expect(req.request.params.has('cpf')).toBe(false);
    req.flush([{ ...pessoa, id: 1 }]);
  });

  it('deve alterar uma pessoa com PUT no id', () => {
    service.alterar({ ...pessoa, id: 3 }).subscribe();

    const req = httpMock.expectOne(url + '3/');
    expect(req.request.method).toBe('PUT');
    req.flush({ ...pessoa, id: 3 });
  });

  it('deve excluir uma pessoa com DELETE no id', () => {
    service.excluir(3).subscribe();

    const req = httpMock.expectOne(url + '3/');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });

  it('deve buscar o peso ideal no server', () => {
    service.calcularPesoIdeal(3).subscribe((resp) => {
      expect(resp.peso_ideal).toBe(72.86);
    });

    const req = httpMock.expectOne(url + '3/peso-ideal/');
    expect(req.request.method).toBe('GET');
    req.flush({ peso_ideal: 72.86 });
  });
});
