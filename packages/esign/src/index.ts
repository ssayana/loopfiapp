/**
 * Near-zero-cost E-Signature adapter backed by Documenso
 * (Open-source AGPL-3.0 container run as a standalone microservice, or Documenso Cloud free tier).
 */

export interface SafeSigningRequest {
  dealId: string;
  investorEmail: string;
  investorName: string;
  documentTitle: string;
  amountUsd: number;
  instrument: 'SAFE' | 'CCPS' | 'CONVERTIBLE_NOTE';
}

export interface SafeSigningSession {
  provider: 'DOCUMENSO';
  documentId: string;
  signingUrl: string;
  status: 'PENDING' | 'SIGNED';
}

export class DocumensoClient {
  constructor(
    private readonly apiUrl = process.env.DOCUMENSO_API_URL ?? 'https://app.documenso.com/api/v1',
    private readonly apiKey = process.env.DOCUMENSO_API_KEY ?? ''
  ) {}

  async createSafeSigningSession(req: SafeSigningRequest): Promise<SafeSigningSession> {
    if (!this.apiKey) {
      return {
        provider: 'DOCUMENSO',
        documentId: `documenso_sandbox_${req.dealId}_${Date.now()}`,
        signingUrl: `${this.apiUrl}/sign/sandbox`,
        status: 'PENDING'
      };
    }

    const res = await fetch(`${this.apiUrl}/documents`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`
      },
      body: JSON.stringify({
        title: `${req.documentTitle} (${req.instrument}) - $${req.amountUsd}`,
        recipients: [{ name: req.investorName, email: req.investorEmail, role: 'SIGNER' }]
      })
    });

    if (!res.ok) throw new Error(`Documenso document creation failed: ${res.status}`);
    const data = (await res.json()) as { id: string; signingUrl?: string };
    return {
      provider: 'DOCUMENSO',
      documentId: data.id,
      signingUrl: data.signingUrl ?? `${this.apiUrl}/documents/${data.id}`,
      status: 'PENDING'
    };
  }
}
