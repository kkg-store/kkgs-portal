export type AsciiArtName = "ledger-mark" | "404" | "500" | "offline" | "maintenance";

export const ASCII_ART: Record<AsciiArtName, string[]> = {
  "ledger-mark": [
    "+------------------+",
    "|  DUKAAN  LEDGER  |",
    "|  [===]  Rs 0.00  |",
    "|  SHA-256 VERIFIED|",
    "+------------------+",
  ],
  "404": [
    "+------------------+",
    "|    4 0 4         |",
    "|  SHELF IS EMPTY  |",
    "|  RETURN TO SHOP  |",
    "+------------------+",
  ],
  "500": [
    "+------------------+",
    "|    5 0 0         |",
    "|  LEDGER PAUSED   |",
    "|  TRY AGAIN SOON  |",
    "+------------------+",
  ],
  offline: [
    "+------------------+",
    "|  OFFLINE QUEUE   |",
    "|  SAVED LOCALLY   |",
    "|  READY TO SYNC   |",
    "+------------------+",
  ],
  maintenance: [
    "+------------------+",
    "|   STOCK COUNT    |",
    "|  RECONCILING...  |",
    "|  BACK SHORTLY    |",
    "+------------------+",
  ],
};
