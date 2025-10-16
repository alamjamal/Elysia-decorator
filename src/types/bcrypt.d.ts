declare module "bcrypt" {
  export function hash(data: string, saltOrRounds: any): Promise<string>;
  export function compare(data: string, encrypted: string): Promise<boolean>;
  const b: any;
  export default b;
}
