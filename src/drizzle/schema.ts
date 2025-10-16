// Helper file for drizzle-kit generation.
// Exports the table definitions used by your app so drizzle-kit can read them.
import { userTable } from "../modules/users/user.table";
import { otpTable } from "../modules/users/otp.table";

// drizzle-kit will import this file; export the tables in a way the tool can read.
export const schema = {
  userTable,
  otpTable,
};

export default schema;
