// ============================================================
// 🎯 TODO 4: Model de Usuários com bcrypt
// ============================================================
// import { readFile, writeFile } from "fs/promises";
// import bcrypt from "bcrypt";
//
// interface User { id: number; nome: string; email: string; senha: string; }
// const ARQUIVO = "dados/usuarios.json";
// const SALT_ROUNDS = 10;
//
// Funções para criar:
//   carregar(): Promise<User[]>
//   salvar(users: User[]): Promise<void>
//   buscarPorEmail(email: string): Promise<User | undefined>
//   buscarPorId(id: number): Promise<User | undefined>
//   registrar(nome, email, senhaTexto): Promise<User>
//     → verificar email duplicado
//     → bcrypt.hash(senhaTexto, SALT_ROUNDS)
//     → salvar com hash
//   login(email, senhaTexto): Promise<User | null>
//     → buscar por email
//     → bcrypt.compare(senhaTexto, user.senha)
//     → retornar user se correto, null se errado
// ============================================================

import { readFile, writeFile } from "fs/promises";
import bcrypt from "bcrypt";

export interface User {
  id: number;
  nome: string;
  email: string;
  senha: string;
}

const ARQUIVO = "dados/usuarios.json";
const SALT_ROUNDS = 10;

export class UserModel {
  static async carregar(): Promise<User[]> {
    try {
      const dados = await readFile(ARQUIVO, "utf-8");
      return JSON.parse(dados);
    } catch {
      return [];
    }
  }

  static async salvar(users: User[]): Promise<void> {
    await writeFile(ARQUIVO, JSON.stringify(users, null, 2));
  }

  static async buscarPorEmail(email: string): Promise<User | undefined> {
    const users = await this.carregar();
    return users.find(u => u.email === email);
  }

  static async buscarPorId(id: number): Promise<User | undefined> {
    const users = await this.carregar();
    return users.find(u => u.id === id);
  }

  static async registrar(nome: string, email: string, senhaTexto: string): Promise<User> {
    const users = await this.carregar();

    const existe = users.find(u => u.email === email);
    if (existe) {
      throw new Error("Email já cadastrado");
    }

    const hash = await bcrypt.hash(senhaTexto, SALT_ROUNDS);

    const novo: User = {
      id: users.length + 1,
      nome,
      email,
      senha: hash
    };

    users.push(novo);
    await this.salvar(users);

    return novo;
  }

  static async login(email: string, senhaTexto: string): Promise<User | null> {
    const user = await this.buscarPorEmail(email);

    if (!user) return null;

    const ok = await bcrypt.compare(senhaTexto, user.senha);

    return ok ? user : null;
  }
}