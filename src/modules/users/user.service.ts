import { injectable } from "tsyringe";
import { Database } from "../../config/database";
import { InjectTable } from "../../common/decorators/inject-table.decorator";
import { userTable } from "../users/user.table";

@injectable()
export class UserService {
  private db = Database.getInstance();

  constructor(@InjectTable(userTable) private table: typeof userTable) {}

  async list() {
    return this.db.select().from(this.table);
  }
}
