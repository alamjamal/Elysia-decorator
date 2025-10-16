import "reflect-metadata";
export const ROLES_KEY = Symbol("roles");

export function Roles(...roles: string[]) {
  return (target: any, key?: string | symbol) => {
    Reflect.defineMetadata(ROLES_KEY, roles, target, key!);
  };
}
