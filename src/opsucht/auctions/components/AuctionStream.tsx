import { useState } from "react";
import type { Auction, AuctionEventType, AuctionStreamEvent } from "../types/auction";
import { formatiereVorZeit, formatiereZahl } from "../utils/auctionUtils";
import { useSpielerNamen } from "../utils/playerNames";

interface AuctionStreamProps {
    events: AuctionStreamEvent[];
    connected: boolean;
    onSelect: (objAuktion: Auction) => void;
    onClear: () => void;
}

type StreamFilter = "alle" | "neu" | "gebote" | "kauf" | "ende";

const objFilterTypen: Record<StreamFilter, AuctionEventType[] | null> = {
    alle: null,
    neu: ["auction.created"],
    gebote: ["auction.bid_placed"],
    kauf: ["auction.instant_bought", "auction.sold"],
    ende: ["auction.expired", "auction.cancelled", "auction.removed"]
};

const arrFilter: { id: StreamFilter; label: string }[] = [
    { id: "alle", label: "Alle" },
    { id: "neu", label: "Neue Auktionen" },
    { id: "gebote", label: "Neue Gebote" },
    { id: "kauf", label: "Käufe" },
    { id: "ende", label: "Beendet" }
];

const objMeta: Record<string, { label: string; ton: string }> = {
    "auction.created": { label: "Neu", ton: "tone-green" },
    "auction.bid_placed": { label: "Neues Gebot", ton: "tone-purple" },
    "auction.instant_bought": { label: "Sofortkauf", ton: "tone-blue" },
    "auction.sold": { label: "Verkauft", ton: "tone-green" },
    "auction.expired": { label: "Abgelaufen", ton: "tone-gray" },
    "auction.cancelled": { label: "Abgebrochen", ton: "tone-red" },
    "auction.updated": { label: "Aktualisiert", ton: "tone-yellow" },
    "auction.removed": { label: "Entfernt", ton: "tone-gray" }
};

function beschreibe(objEreignis: AuctionStreamEvent, fktName: (strWert: string | undefined) => string) {
    const objAuktion = objEreignis.auction;
    const strBieter = objAuktion.highestBidder ? fktName(objAuktion.highestBidder) : "Jemand";
    const strVerkaeufer = fktName(objAuktion.seller);

    switch (objEreignis.typ) {
        case "auction.created":
            return <>{strVerkaeufer} startet bei <b>{formatiereZahl(objAuktion.startBid)} Coins</b></>;
        case "auction.bid_placed":
            return <>{strBieter} bietet <b>{formatiereZahl(objAuktion.currentBid)} Coins</b></>;
        case "auction.instant_bought":
            return <>{strBieter} kauft sofort für <b>{formatiereZahl(objAuktion.instantBuyPrice ?? objAuktion.currentBid)} Coins</b></>;
        case "auction.sold":
            return <>Verkauft an {strBieter} für <b>{formatiereZahl(objAuktion.currentBid)} Coins</b></>;
        case "auction.expired":
            return <>Abgelaufen bei <b>{formatiereZahl(objAuktion.currentBid)} Coins</b></>;
        case "auction.cancelled":
            return <>Auktion von {strVerkaeufer} abgebrochen</>;
        default:
            return <>Aktuelles Gebot <b>{formatiereZahl(objAuktion.currentBid)} Coins</b></>;
    }
}

export default function AuctionStream({ events, connected, onSelect, onClear }: AuctionStreamProps) {
    const fktName = useSpielerNamen();
    const [strFilter, setStrFilter] = useState<StreamFilter>("alle");
    const [arrEingefroren, setArrEingefroren] = useState<AuctionStreamEvent[] | null>(null);

    const arrQuelle = arrEingefroren ?? events;
    const arrTypen = objFilterTypen[strFilter];
    const arrAnzeige = arrTypen ? arrQuelle.filter((objEreignis) => arrTypen.includes(objEreignis.typ)) : arrQuelle;

    return (
        <section className="marketplace-section">
            <div className="section-heading">
                <div>
                    <div className="section-eyebrow">LIVE STREAM</div>
                    <h2>Aktivitäten in Echtzeit</h2>
                    <p>Neue Auktionen, Gebote, Käufe und beendete Auktionen sofort im Überblick.</p>
                </div>
            </div>

            <div className="stream-toolbar">
                <div className="stream-chips">
                    {arrFilter.map((objEintrag) => (
                        <button
                            key={objEintrag.id}
                            className={strFilter === objEintrag.id ? "stream-chip active" : "stream-chip"}
                            onClick={() => setStrFilter(objEintrag.id)}
                        >
                            {objEintrag.label}
                        </button>
                    ))}
                </div>

                <div className="stream-actions">
                    <button onClick={() => setArrEingefroren(arrEingefroren ? null : events)}>
                        {arrEingefroren ? "Fortsetzen" : "Pausieren"}
                    </button>
                    <button onClick={() => { setArrEingefroren(null); onClear(); }}>Leeren</button>
                </div>
            </div>

            <div className="results-info">
                <span><strong>{arrAnzeige.length}</strong> Ereignisse</span>
                <span className="update-info">{arrEingefroren ? "Pausiert" : connected ? "Live verbunden" : "Verbindung wird hergestellt.."}</span>
            </div>

            {arrAnzeige.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-icon">◷</div>
                    <h3>Warte auf Ereignisse</h3>
                    <p>Sobald jemand bietet oder eine neue Auktion startet, erscheint es hier.</p>
                </div>
            ) : (
                <div className="stream-list">
                    {arrAnzeige.map((objEreignis) => {
                        const objInfo = objMeta[objEreignis.typ] ?? { label: objEreignis.typ, ton: "tone-gray" };

                        return (
                            <article key={objEreignis.id} className={`stream-item ${objInfo.ton}`} onClick={() => onSelect(objEreignis.auction)}>
                                <div className="stream-thumb">
                                    {objEreignis.auction.item.icon ? <img src={objEreignis.auction.item.icon} alt="" /> : "◇"}
                                </div>
                                <div className="stream-body">
                                    <div className="stream-title">
                                        <span className="stream-badge">{objInfo.label}</span>
                                        <strong>{objEreignis.auction.item.displayName}</strong>
                                        <em>x{objEreignis.auction.item.amount}</em>
                                    </div>
                                    <p className="stream-text">{beschreibe(objEreignis, fktName)}</p>
                                </div>
                                <span className="stream-time">{formatiereVorZeit(objEreignis.zeit)}</span>
                            </article>
                        );
                    })}
                </div>
            )}
        </section>
    );
}
