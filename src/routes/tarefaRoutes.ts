import { Router, Request, Response } from "express";
import * as TarefaModel from "../models/tarefaModel";

export const tarefaRoutes = Router();

tarefaRoutes.get("/", async (req: Request, res: Response) => {
  if (!req.session.userId) {
    req.session.flash = "Faça login primeiro";
    return res.redirect("/login");
  }

  const tarefas = await TarefaModel.listarPorUsuario(req.session.userId);

  res.render("tarefas", {
    nome: req.session.userName,
    tarefas,
    flash: req.session.flash
  });

  req.session.flash = undefined;
});

tarefaRoutes.post("/tarefas", async (req: Request, res: Response) => {
  if (!req.session.userId) {
    req.session.flash = "Faça login primeiro";
    return res.redirect("/login");
  }

  const { titulo } = req.body;

  if (!titulo || titulo.trim() === "") {
    req.session.flash = "Digite uma tarefa válida";
    return res.redirect("/tarefas");
  }

  await TarefaModel.adicionar(req.session.userId, titulo);

  req.session.flash = "Tarefa adicionada!";
  res.redirect("/tarefas");
});

tarefaRoutes.post("/tarefas/:id/concluir", async (req: Request, res: Response) => {
  if (!req.session.userId) {
    return res.redirect("/login");
  }

  await TarefaModel.concluir(
    Number(req.params.id),
    req.session.userId
  );

  res.redirect("/tarefas");
});

tarefaRoutes.post("/tarefas/:id/remover", async (req: Request, res: Response) => {
  if (!req.session.userId) {
    return res.redirect("/login");
  }

  await TarefaModel.remover(
    Number(req.params.id),
    req.session.userId
  );

  res.redirect("/tarefas");
});