import { z } from "zod";
import { validateAllowedEmail } from "./email-allowlist";

export const loginSchema = z.object({
  email: z.string().trim().email("Informe um e-mail válido."),
  password: z.string().min(1, "Informe sua senha."),
});

export const registerSchema = z
  .object({
    nome: z
      .string()
      .trim()
      .min(2, "Informe seu nome completo.")
      .max(120, "Nome muito longo."),
    email: z
      .string()
      .trim()
      .refine((value) => validateAllowedEmail(value).valid, {
        message:
          "Use um provedor de e-mail confiável (Gmail, Outlook, Hotmail, Live, Yahoo, iCloud ou Proton) ou entre com Google.",
      }),
    ddi: z
      .string()
      .trim()
      .regex(/^\+\d{1,4}$/, "Código do país inválido.")
      .default("+1"),
    telefone: z.string().trim().max(30).optional().default(""),
    password: z
      .string()
      .min(8, "A senha deve ter no mínimo 8 caracteres.")
      .max(128, "Senha muito longa."),
    confirmPassword: z.string(),
    acceptedTerms: z.literal(true, {
      errorMap: () => ({
        message:
          "Você precisa concordar com os Termos / Privacidade para criar sua conta.",
      }),
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "As senhas informadas não conferem.",
  });

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Informe um e-mail válido."),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
