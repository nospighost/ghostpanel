import type { Auction, AuctionEventType } from "../types/auction";
import { istAnzeigbar } from "../utils/auctionUtils";

export function normalisiereAuktion(objRoh: unknown): Auction | null {
    const objQuelle = objRoh as Partial<Auction> & { auction?: unknown };

    if (objQuelle && objQuelle.auction && typeof objQuelle.auction === "object") {
        return normalisiereAuktion(objQuelle.auction);
    }

    if (!objQuelle || !objQuelle.uid || !objQuelle.item || !objQuelle.item.material) {
        return null;
    }

    if (!istAnzeigbar(objQuelle.item.material)) {
        return null;
    }

    const objItem = objQuelle.item;

    return {
        uid: objQuelle.uid,
        seller: objQuelle.seller ?? "Unbekannt",
        category: objQuelle.category ?? "UNKNOWN",
        state: objQuelle.state ?? "ACTIVE",
        startBid: objQuelle.startBid ?? 0,
        instantBuyPrice: objQuelle.instantBuyPrice,
        currentBid: objQuelle.currentBid ?? objQuelle.startBid ?? 0,
        highestBidder: objQuelle.highestBidder,
        bids: objQuelle.bids ?? {},
        startTime: objQuelle.startTime ?? new Date().toISOString(),
        endTime: objQuelle.endTime ?? new Date().toISOString(),
        item: {
            material: objItem.material,
            icon: objItem.icon ?? "",
            amount: objItem.amount ?? 1,
            displayName: objItem.displayName || objItem.material.replaceAll("_", " "),
            lore: Array.isArray(objItem.lore) ? objItem.lore : [],
            enchantments: objItem.enchantments ?? {}
        }
    };
}

const API_URL = "https://api.opsucht.net/auctions";

export async function ladeAktiveAuktionen(): Promise<Auction[]> {
    const objAntwort = await fetch(`${API_URL}/active`);

    if (!objAntwort.ok) {
        throw new Error(`Fehler beim Laden der Auktionen: ${objAntwort.status}`);
    }

    const objDaten: unknown = await objAntwort.json();

    if (!Array.isArray(objDaten)) {
        throw new Error("Ungültiges Datenformat der API");
    }

    return objDaten
        .map((objEintrag) => normalisiereAuktion(objEintrag))
        .filter((objEintrag): objEintrag is Auction => objEintrag !== null);
}

export function verbindeAuktionsStream(
    onEvent: (strEvent: AuctionEventType, objDaten: unknown) => void,
    onError?: () => void,
    onOpen?: () => void
): { close: () => void } {
    const arrEvents: AuctionEventType[] = [
        "auction.created",
        "auction.bid_placed",
        "auction.instant_bought",
        "auction.sold",
        "auction.expired",
        "auction.cancelled",
        "auction.updated",
        "auction.removed",
        "stream.reset"
    ];

    let objEventSource: EventSource | null = null;
    let intTimer: number | undefined;
    let blnBeendet = false;
    let blnNeuVerbunden = false;

    const verbinde = () => {
        const objQuelle = new EventSource(`${API_URL}/stream`);
        objEventSource = objQuelle;

        objQuelle.onopen = () => {
            onOpen?.();

            if (blnNeuVerbunden) {
                onEvent("stream.reset", null);
                blnNeuVerbunden = false;
            }
        };

        arrEvents.forEach((strEvent) => {
            objQuelle.addEventListener(strEvent, (objNachricht: MessageEvent) => {
                try {
                    const objDaten = objNachricht.data ? JSON.parse(objNachricht.data) : null;
                    onEvent(strEvent, objDaten);
                } catch (objFehler) {
                    console.error(`Fehler beim Verarbeiten von ${strEvent}:`, objFehler);
                }
            });
        });

        objQuelle.onerror = () => {
            onError?.();

            if (objQuelle.readyState === EventSource.CLOSED && !blnBeendet) {
                blnNeuVerbunden = true;
                intTimer = window.setTimeout(verbinde, 5000);
            }
        };
    };

    verbinde();

    return {
        close: () => {
            blnBeendet = true;
            window.clearTimeout(intTimer);
            objEventSource?.close();
        }
    };
}
