import { computeChainHash } from "./hashChain";
import type { Paisa } from "./money";

export type LedgerDirection = "UDHAAR_GIVEN" | "PAISE_MILE" | "ADJUSTMENT";

export interface LedgerEntryRecord {
  id: string;
  shopId: string;
  partyId: string;
  direction: LedgerDirection;
  amountPaisa: Paisa;
  prevHash: string;
  hash: string;
  supersedesId?: string | null;
}

export function computePartyBalancePaisa(entries: LedgerEntryRecord[]): Paisa {
  let balance = 0n;
  for (const entry of entries) {
    if (entry.direction === "UDHAAR_GIVEN") {
      balance += entry.amountPaisa;
    } else if (entry.direction === "PAISE_MILE") {
      balance -= entry.amountPaisa;
    } else {
      balance += entry.amountPaisa;
    }
  }
  return balance;
}

export function buildLedgerEntry(params: {
  id: string;
  shopId: string;
  partyId: string;
  direction: LedgerDirection;
  amountPaisa: Paisa;
  prevHash: string;
  supersedesId?: string | null;
}): LedgerEntryRecord {
  const hash = computeChainHash(params.prevHash, {
    id: params.id,
    shopId: params.shopId,
    partyId: params.partyId,
    direction: params.direction,
    amountPaisa: params.amountPaisa.toString(),
    supersedesId: params.supersedesId ?? null,
  });
  return {
    ...params,
    hash,
  };
}
