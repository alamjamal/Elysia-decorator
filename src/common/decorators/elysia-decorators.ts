import "reflect-metadata";
import { container } from "tsyringe";

const getMethodFunction = (method: string, path: string, options: any) => {
  return (target: any, propertyKey: string | symbol) => {
    if (!Reflect.hasMetadata("routes", target.constructor)) {
      Reflect.defineMetadata("routes", [], target.constructor);
    }
    const routes = Reflect.getMetadata("routes", target.constructor) as any[];
    if (!propertyKey) throw new Error("Consider adding a method for the route");
    routes.push({
      path,
      method,
      methodName: propertyKey,
      options,
    });
    Reflect.defineMetadata("routes", routes, target.constructor);
  };
};

const createRouteMethod =
  (method: string) =>
  (path = "/", options: any = { config: { allowMeta: false } }) =>
    getMethodFunction(method, path, options);

export const Get = createRouteMethod("GET");
export const Post = createRouteMethod("POST");
export const Put = createRouteMethod("PUT");
export const Delete = createRouteMethod("DELETE");
export const Patch = createRouteMethod("PATCH");
export const Head = createRouteMethod("HEAD");
export const Options = createRouteMethod("OPTIONS");
export const Websocket = createRouteMethod("WS");

export const Custom = (
  method: string,
  path: string,
  options: any = { config: { allowMeta: false } }
) => getMethodFunction(method, path, options);

export function Controller(path = ""): ClassDecorator {
  return (target: any) => {
    Reflect.defineMetadata("basePath", path, target);
  };
}

export function Body(): ParameterDecorator {
  return (
    target: Object,
    propertyKey: string | symbol | undefined,
    parameterIndex: number
  ) => {
    // propertyKey may be undefined in some edge cases, but for methods it'll be a string|symbol
    const key = propertyKey as string | undefined;
    const params =
      (Reflect.getMetadata("params", target, key as string) as any[]) || [];
    params.push({ index: parameterIndex, type: "body" });
    Reflect.defineMetadata("params", params, target, key as string);
  };
}

export function Use(middleware: any): MethodDecorator {
  return (target: any, propertyKey: string | symbol) => {
    const uses = Reflect.getMetadata("uses", target.constructor) || {};
    const list = uses[propertyKey as string] || [];
    list.push(middleware);
    uses[propertyKey as string] = list;
    Reflect.defineMetadata("uses", uses, target.constructor);
  };
}

// Elysia plugin factory: registers controllers and routes on the app
export function decorators(
  { controllers = [] as any[] } = { controllers: [] }
) {
  return (app: any) => {
    for (const ControllerClass of controllers) {
      const base = Reflect.getMetadata("basePath", ControllerClass) || "";
      const routes = Reflect.getMetadata("routes", ControllerClass) || [];

      // Resolve controller via tsyringe container to allow injection
      const instance: any = container.resolve(ControllerClass as any);

      for (const route of routes as any[]) {
        const fullPath = (base + route.path).replace(/\/+/g, "/");
        const method = route.method.toLowerCase();

        let methodUses =
          ((Reflect.getMetadata("uses", ControllerClass) as any) || {})[
            route.methodName as string
          ] || [];

        // Reverse middleware array because decorators are applied bottom-to-top
        // but we want top-to-bottom execution order
        methodUses = [...methodUses].reverse();

        console.log(
          `📋 Route ${method.toUpperCase()} ${fullPath} - Middlewares count:`,
          methodUses.length
        );

        const handler = async (ctx: any) => {
          console.log(
            `🎯 Handler called for ${method.toUpperCase()} ${fullPath}`
          );

          // Create the actual handler function that will be called at the end
          const executeHandler = async () => {
            // build arguments for the controller method
            const params =
              (Reflect.getMetadata(
                "params",
                instance,
                route.methodName as string
              ) as any[]) || [];
            const args: any[] = [];

            // If no parameter decorators are used, pass the full context
            if (params.length === 0) {
              args.push(ctx);
            } else {
              for (const p of params) {
                if (p.type === "body") {
                  // Elysia will automatically validate and parse body if schema is provided
                  // and inject it into ctx.body. Just use ctx.body directly.
                  const body = (ctx as any).body;
                  args[p.index] = body;
                }
              }
            }

            // call controller method
            return await (instance as any)[route.methodName].apply(
              instance,
              args
            );
          };

          // Build middleware chain from last to first (reverse order)
          // If we have [jwtGuard, rolesGuard], we want: jwtGuard -> rolesGuard -> handler
          // So we build: handler -> wrap with rolesGuard -> wrap with jwtGuard
          let next = executeHandler;

          for (let i = methodUses.length - 1; i >= 0; i--) {
            const middleware = methodUses[i];
            const nextInChain = next;
            console.log(
              `🔗 Building chain - Middleware ${i}:`,
              middleware.name || "anonymous"
            );

            next = async () => {
              console.log(
                `⚡ Executing middleware ${i}:`,
                middleware.name || "anonymous"
              );
              const result = await middleware(ctx, nextInChain);
              console.log(`✓ Middleware ${i} completed`);
              return result;
            };
          }

          // Execute the chain starting from the first middleware
          console.log("🚀 Starting middleware chain execution");
          const result = await next();
          console.log("✅ Chain execution completed");
          return result;
        };

        // register route on app with schema validation
        if (typeof app[method] === "function") {
          // If body schema is provided, pass it to Elysia for automatic validation
          if (route.options?.body) {
            app[method](fullPath, handler, {
              body: route.options.body,
            });
          } else {
            app[method](fullPath, handler);
          }
        } else {
          // fallback: try register via app.route
          if (app.route) app.route(method, fullPath, handler);
        }
      }
    }
    return app;
  };
}

export default {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Patch,
  Head,
  Options,
  Websocket,
  Custom,
  Body,
  Use,
  decorators,
};
