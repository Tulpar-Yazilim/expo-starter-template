// TODO: Replace these with your app's pages, the stores ask for them
export const LINKS = {
  privacy: 'https://example.com/privacy',
  terms: 'https://example.com/terms',
  website: 'https://example.com',
} as const;

export type LinkName = keyof typeof LINKS;

export const isLinkName = (name: unknown): name is LinkName =>
  typeof name === 'string' && Object.keys(LINKS).includes(name);
