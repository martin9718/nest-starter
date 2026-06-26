export abstract class RefreshTokenHasher {
  abstract generate(): { token: string; tokenHash: string };
  abstract hash(token: string): string;
}
