import { Injectable, type OnModuleInit } from "@nestjs/common";
import { exportJWK, importPKCS8, type JWK, jwtVerify, SignJWT } from "jose";
import { createPublicKey } from "node:crypto";
import { Config } from "../config.js";
import type { SessionInfo } from "../gateway/request.js";
import { ACCESS_TTL_SECONDS, CONTEXT_TTL_SECONDS } from "./cookies.js";

const ISSUER = "meridian-identity";

/**
 * Two kinds of signed token, with separate keys:
 * - access token: HS256 with a secret only core knows; proves who is logged in.
 * - context token: RS256 with its own key pair; carries personalisation attributes and can be checked
 *   by anyone with the public key (published as a JWKS). Never carries the customer ID.
 */
@Injectable()
export class TokensService implements OnModuleInit {
  private contextKey!: Awaited<ReturnType<typeof importPKCS8>>;
  private publicJwk!: JWK;

  constructor(private readonly config: Config) {}

  async onModuleInit() {
    this.contextKey = await importPKCS8(this.config.contextPrivateKeyPem, "RS256");
    const pub = createPublicKey(this.config.contextPrivateKeyPem);
    this.publicJwk = { ...(await exportJWK(pub)), kid: this.config.contextKeyId, alg: "RS256", use: "sig" };
  }

  signAccess(s: SessionInfo) {
    return new SignJWT({ sid: s.sessionId })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject(s.customerId)
      .setIssuer(ISSUER)
      .setAudience("meridian-core")
      .setIssuedAt()
      .setExpirationTime(`${ACCESS_TTL_SECONDS}s`)
      .sign(this.config.accessTokenSecret);
  }

  async verifyAccess(token: string): Promise<SessionInfo | null> {
    try {
      const { payload } = await jwtVerify(token, this.config.accessTokenSecret, {
        issuer: ISSUER, audience: "meridian-core", algorithms: ["HS256"],
      });
      if (typeof payload.sub !== "string" || typeof payload.sid !== "string") return null;
      return { customerId: payload.sub, sessionId: payload.sid };
    } catch {
      return null;
    }
  }

  signContext(attrs: Record<string, unknown>) {
    return new SignJWT({ attrs })
      .setProtectedHeader({ alg: "RS256", kid: this.config.contextKeyId, typ: "JWT" })
      .setIssuer(ISSUER)
      .setAudience("personalisation")
      .setIssuedAt()
      .setExpirationTime(`${CONTEXT_TTL_SECONDS}s`)
      .sign(this.contextKey);
  }

  jwks() {
    return { keys: [this.publicJwk] };
  }
}
