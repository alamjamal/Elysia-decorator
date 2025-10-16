import "reflect-metadata";
import * as t from "@sinclair/typebox";
import { Elysia } from "elysia";
import { decorators } from "./common/decorators/elysia-decorators";
import { openapi } from "@elysiajs/openapi";
import { Database } from "./config/database";
import { registerTables } from "./common/decorators/inject-table.decorator";
import { table } from "./modules/users/user.table";
import { otpTables } from "./modules/users/otp.table";
import { UserController } from "./modules/users/user.controller";

async function bootstrap() {
  Database.getInstance();
  registerTables({ ...table, ...otpTables });

  const app = new Elysia()
    .use(
      (decorators as any)({
        controllers: [UserController],
      })
    )
    .use(openapi() as any)
    .get("/", () => "Elysia + Drizzle + OTP + DTO Validation ✅")
    .listen(3000);

  console.log("🚀 Server running on http://localhost:3000");
}

bootstrap();
