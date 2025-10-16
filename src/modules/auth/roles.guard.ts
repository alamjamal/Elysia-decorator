export function rolesGuard(roles: string[]) {
  return async (ctx: any, next: any) => {
    const user = (ctx as any).user;

    if (!user || !roles.includes(user.role)) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403,
      });
    }
    return next();
  };
}
