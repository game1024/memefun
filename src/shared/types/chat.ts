export interface TextSegment {
  type: 'text';
  text: string;
}

export interface RedPacketSegment {
  type: 'redpacket';
  title: string;
}

export type TransferStatus = 'accepted' | 'pending';

export interface TransferSegment {
  type: 'transfer';
  /** Amount text, already normalized (e.g. "520.00") */
  amount: string;
  /** `pending` means the transfer has not been accepted yet. */
  status: TransferStatus;
}

export type MessageSegment = TextSegment | RedPacketSegment | TransferSegment;
