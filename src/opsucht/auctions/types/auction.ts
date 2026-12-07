export interface AuctionItem {
    material: string;
    icon: string;
    amount: number;
    displayName: string;
    lore: string[];
    enchantments: Record<string, number>;
}

export interface Auction {
    uid: string;
    seller: string;
    item: AuctionItem;
    category: string;
    state: string;
    startBid: number;
    instantBuyPrice?: number;
    currentBid: number;
    highestBidder?: string;
    bids: Record<string, number>;
    startTime: string;
    endTime: string;
}

export interface AuctionRemovedEvent {
    uid: string;
}

export type AuctionEventType =
    | "auction.created"
    | "auction.bid_placed"
    | "auction.instant_bought"
    | "auction.sold"
    | "auction.expired"
    | "auction.cancelled"
    | "auction.updated"
    | "auction.removed"
    | "stream.reset";

export type AuctionSort = "newest" | "ending" | "price-low" | "price-high";

export type AuctionView = "market" | "stream";

export interface AuctionStreamEvent {
    id: number;
    typ: AuctionEventType;
    auction: Auction;
    zeit: number;
}
