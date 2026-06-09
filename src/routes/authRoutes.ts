import { Router } from "express";
import { UserModel } from "../models/userModel";

export const authRoutes = Router();

authRoutes.get("/login", (req, res) => {
  res.render("login", { flash: req.session.flash });
  req.session.flash = undefined;
});

authRoutes.get("/registro", (req, res) => {
  res.render("registro", { flash: req.session.flash });
  req.session.flash = undefined;
});

authRoutes.post("/registro", async (req, res) => {
  const { nome, email, senha } = req.body;

  if (!nome || !email || !senha || senha.length < 6) {
    req.session.flash = "Dados inválidos";
    return res.redirect("/registro");
  }

  try {
    await UserModel.registrar(nome, email, senha);
    req.session.flash = "Conta criada!";
    res.redirect("/login");
  } catch {
    req.session.flash = "Email já cadastrado";
    res.redirect("/registro");
  }
});

authRoutes.post("/login", async (req, res) => {
  const { email, senha } = req.body;

  const user = await UserModel.login(email, senha);

  if (!user) {
    req.session.flash = "Email ou senha incorretos";
    return res.redirect("/login");
  }

  req.session.userId = user.id;
  req.session.userName = user.nome;

  res.redirect("/tarefas");
});

authRoutes.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.redirect("/login");
  });
});