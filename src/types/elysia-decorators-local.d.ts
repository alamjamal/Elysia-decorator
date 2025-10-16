declare module "../../common/decorators/elysia-decorators" {
  export function Controller(path?: string): ClassDecorator;
  export function Body(): ParameterDecorator;
  export function Use(middleware: any): MethodDecorator;

  export type RouteOptions = {
    config?: { allowMeta?: boolean };
    body?: any;
  } & Record<string, any>;
  export function Get(path?: string, options?: RouteOptions): MethodDecorator;
  export function Post(path?: string, options?: RouteOptions): MethodDecorator;
  export function Put(path?: string, options?: RouteOptions): MethodDecorator;
  export function Delete(
    path?: string,
    options?: RouteOptions
  ): MethodDecorator;
  export function Patch(path?: string, options?: RouteOptions): MethodDecorator;
  export function Head(path?: string, options?: RouteOptions): MethodDecorator;
  export function Options(
    path?: string,
    options?: RouteOptions
  ): MethodDecorator;
  export function Websocket(
    path?: string,
    options?: RouteOptions
  ): MethodDecorator;
  export function Custom(
    method: string,
    path?: string,
    options?: RouteOptions
  ): MethodDecorator;

  export function decorators(opts?: { controllers?: any[] }): (app: any) => any;
}
