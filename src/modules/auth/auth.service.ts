import { injectable } from "tsyringe";
import { eq, or } from "drizzle-orm";
import bcrypt from "bcrypt";
import { config } from "../../config/env";
import { InjectTable } from "../../common/decorators/inject-table.decorator";
import { Database } from "../../config/database";
import { userTable } from "../users/user.table";
import { otpTable } from "../users/otp.table";
import { UserRole } from "../../common/enums/UserRole";
import { signAccessToken } from "./jwt.utils";

function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

@injectable()
export class AuthService {
  private db = Database.getInstance();

  constructor(
    @InjectTable(userTable) private users: typeof userTable,
    @InjectTable(otpTable) private otps: typeof otpTable
  ) {}

  async register(
    email: string,
    password: string,
    mobile: string,
    name?: string
  ) {
    // ensure `or` is imported from "drizzle-orm"
    const existing = await this.db.query.userTable.findFirst({
      where: or(eq(this.users.email, email), eq(this.users.mobile, mobile)),
    });
    if (existing) throw new Error("Email or mobile number already registered");

    const hash = await bcrypt.hash(password, 10);
    const [user] = await this.db
      .insert(this.users)
      .values({
        email,
        password: hash,
        mobile,
        name,
        role: UserRole.USER,
      })
      .returning();
    // remove password before returning
    // delete (user as any).password;
    return user;
  }

  /**
   * Step 1: Validate credentials & generate OTP
   */
  async login(email: string, password: string) {
    const user = await this.db.query.userTable.findFirst({
      where: eq(this.users.email, email),
    });
    if (!user) throw new Error("User not found");

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) throw new Error("Invalid credentials");

    // Delete old OTP records for this user
    await this.db.delete(this.otps).where(eq(this.otps.userId, user.id));

    // Generate new OTP & store
    const otp = generateOTP();
    const expires = new Date(Date.now() + 15 * 60 * 1000); // 15 min expiry
    await this.db.insert(this.otps).values({
      userId: user.id,
      otp,
      expiresAt: expires,
    });

    // In production, send OTP via SMS/email
    console.log(`📩 OTP for ${email}: ${otp}`);

    return { message: "OTP sent successfully" };
  }

  /**
   * Step 2: Verify OTP & issue JWT token
   */
  async verifyOtp(email: string, otp: string) {
    const user = await this.db.query.userTable.findFirst({
      where: eq(this.users.email, email),
    });
    if (!user) throw new Error("User not found");

    const otpRecord = await this.db.query.otpTable.findFirst({
      where: eq(this.otps.userId, user.id),
    });
    if (!otpRecord) throw new Error("No OTP found for user");
    if (otpRecord.isVerified) throw new Error("OTP already used");

    const now = new Date();
    console.log(
      `⏱️  OTP Check - Now: ${now.toISOString()}, Expires: ${otpRecord.expiresAt.toISOString()}`
    );
    console.log(
      `⏱️  Time diff: ${otpRecord.expiresAt.getTime() - now.getTime()}ms`
    );

    if (otpRecord.expiresAt < now) throw new Error("OTP expired");
    if (otpRecord.otp !== otp) throw new Error("Invalid OTP");

    // Mark verified
    await this.db
      .update(this.otps)
      .set({ isVerified: true })
      .where(eq(this.otps.id, otpRecord.id));

    // Create JWT token using Elysia JWT (1 hour expiry)
    const token = await signAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return { token, user };
  }
}
