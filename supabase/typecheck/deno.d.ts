// Just enough of Deno, the Supabase client and web-push to type-check the edge functions with the site's TypeScript
// (npm run test:advisor), which has neither. Not deployed.
declare const Deno: {
  env: { get(name: string): string | undefined };
  serve(handler: (req: Request) => Response | Promise<Response>): void;
};
declare module "npm:@supabase/supabase-js@2" {
  // The client is only used for the rate-limit table, so it is left untyped here.
  export function createClient(url: string, key: string, options?: unknown): any;
}
declare module "npm:web-push@3.6.7" {
  const webpush: {
    setVapidDetails(subject: string, publicKey: string, privateKey: string): void;
    sendNotification(subscription: { endpoint: string; keys: { p256dh: string; auth: string } }, payload?: string, options?: { TTL?: number }): Promise<unknown>;
  };
  export default webpush;
}
