// Web refresh credentials are server-managed HttpOnly cookies. JavaScript
// cannot read or write them; no token is persisted in browser storage.
export const refreshCredential = {
  get: async (): Promise<null> => null,
  set: async (_value: string): Promise<never> => {
    throw new Error('Web refresh credentials require a server-managed HttpOnly cookie');
  },
  clear: async (): Promise<never> => {
    throw new Error('Web logout must expire the HttpOnly cookie through the auth API');
  },
};
