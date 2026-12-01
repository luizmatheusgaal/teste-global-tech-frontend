export interface Pessoa {
  id?: number;
  nome: string;
  data_nasc: string;
  cpf: string;
  sexo: 'M' | 'F';
  altura: number;
  peso: number;
}

export interface FiltroPessoa {
  nome?: string;
  cpf?: string;
}

export interface PesoIdeal {
  peso_ideal: number;
}
