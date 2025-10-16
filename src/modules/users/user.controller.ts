import {
  Controller,
  Post,
  Get,
  Body,
  Use,
} from "../../common/decorators/elysia-decorators";
import { AuthService } from "../auth/auth.service";
import { UserService } from "../users/user.service";
import { jwtGuard } from "../auth/jwt.guard";
import { Roles } from "../../common/decorators/roles.decorator";
import { rolesGuard } from "../auth/roles.guard";
import { UserRole } from "../../common/enums/UserRole";
import { RegisterDTO, LoginDTO, VerifyOtpDTO } from "./user.dto";
import { injectable } from "tsyringe";

@injectable()
@Controller("/users")
export class UserController {
  constructor(
    private authService: AuthService,
    private userService: UserService
  ) {}

  @Post("/register", { body: RegisterDTO })
  async register(@Body() body: any) {
    const user = await this.authService.register(
      body.email,
      body.password,
      body.mobile,
      body.name
    );
    return { message: "User registered successfully", user };
  }

  @Post("/login", { body: LoginDTO })
  async login(@Body() body: any) {
    const result = await this.authService.login(body.email, body.password);
    return result;
  }

  @Post("/verify-otp", { body: VerifyOtpDTO })
  async verifyOtp(@Body() body: any) {
    const result = await this.authService.verifyOtp(body.email, body.otp);
    return result;
  }

  @Get("/")
  @Use(jwtGuard)
  @Roles(UserRole.USER)
  @Use((ctx: any, next: any) => rolesGuard([UserRole.USER])(ctx, next))
  async list() {
    const users = await this.userService.list();
    return users;
  }
}
