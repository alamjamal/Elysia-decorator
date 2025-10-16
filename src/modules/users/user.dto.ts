import { t } from "elysia";

export const RegisterDTO = t.Object({
  name: t.Optional(t.String({ minLength: 2, maxLength: 50 })),
  email: t.String({ format: "email" }),
  password: t.String({ minLength: 6 }),
  mobile: t.String({
    pattern: "^[6-9]{1}[0-9]{9}$",
    errorMessage: "Invalid mobile number",
  }),
});

export const LoginDTO = t.Object({
  email: t.String({ format: "email" }),
  password: t.String({ minLength: 6 }),
});

export const VerifyOtpDTO = t.Object({
  email: t.String({ format: "email" }),
  otp: t.String({ minLength: 4, maxLength: 6 }),
});
