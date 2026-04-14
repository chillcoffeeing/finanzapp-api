import type { Request, Response } from 'express';
import type { LoginUser } from '../application/login-user.js';
import type { RegisterUser } from '../application/register-user.js';
import type { GetMe } from '../application/get-me.js';
import type { RequestPasswordReset } from '../application/request-password-reset.js';
import type { ResetPassword } from '../application/reset-password.js';

export class AuthController {
  constructor(
    private readonly registerUser: RegisterUser,
    private readonly loginUser: LoginUser,
    private readonly getMe: GetMe,
    private readonly requestReset: RequestPasswordReset,
    private readonly resetPwd: ResetPassword,
  ) {}

  register = async (req: Request, res: Response) => {
    const result = await this.registerUser.execute(req.body);
    res.status(201).json(result);
  };

  login = async (req: Request, res: Response) => {
    const result = await this.loginUser.execute(req.body);
    res.json(result);
  };

  me = async (req: Request, res: Response) => {
    const user = await this.getMe.execute(req.userId!);
    res.json({ user });
  };

  forgotPassword = async (req: Request, res: Response) => {
    await this.requestReset.execute(req.body);
    // Always 202 — never reveal whether the email exists
    res.status(202).json({
      message:
        'Si el correo está registrado, te enviaremos un enlace para restablecer tu contraseña.',
    });
  };

  resetPassword = async (req: Request, res: Response) => {
    const { token, password } = req.body as { token: string; password: string };
    await this.resetPwd.execute({ token, newPassword: password });
    res.json({ message: 'Contraseña actualizada. Ya puedes iniciar sesión.' });
  };
}
