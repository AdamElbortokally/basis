// Just enough of Deno and the Supabase client to type-check the advisor function with the site's TypeScript
// (npm run test:advisor), which has neither. Not deployed.
declare const Deno: {
  env: { get(name: string): string | undefined };
  serve(handler: (req: Request) => Response | Promise<Response>): void;
};
declare module "npm:@supabase/supabase-js@2" {
  // The client is only used for the rate-limit table, so it is left untyped here.
  export function createClient(url: string, key: string, options?: unknown): any;
}
