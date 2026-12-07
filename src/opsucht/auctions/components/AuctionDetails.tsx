import { useEffect } from "react";
import type { Auction } from "../types/auction";
import { formatiereDatum, formatiereZahl } from "../utils/auctionUtils";
import { fordereNamenAn, useSpielerNamen } from "../utils/playerNames";

interface AuctionDetailsProps {
    auction: Auction;
    onClose: () => void;
}

export default function AuctionDetails({ auction, onClose }: AuctionDetailsProps) {
    const fktName = useSpielerNamen();

    useEffect(() => {
        fordereNamenAn([auction.seller, auction.highestBidder, ...Object.keys(auction.bids)]);
    }, [auction]);

    const arrGebote = Object.entries(auction.bids).sort((arrA, arrB) => arrB[1] - arrA[1]).slice(0, 8);
    const arrVerzauberungen = Object.entries(auction.item.enchantments);

    return (
        <div className="modal-backdrop" onClick={onClose}>
            <div className="details-modal" onClick={(objEreignis) => objEreignis.stopPropagation()}>
                <div className="modal-header">
                    <div>
                        <div className="section-eyebrow">AUKTIONSDETAILS</div>
                        <h2>{auction.item.displayName}</h2>
                    </div>
                    <button className="modal-close" onClick={onClose}>×</button>
                </div>

                <div className="modal-item">
                    {auction.item.icon && <img src={auction.item.icon} alt="" />}
                    <div>
                        <strong>{auction.item.material}</strong>
                        <span>Menge: {auction.item.amount} · Verkäufer: {fktName(auction.seller)}</span>
                    </div>
                </div>

                <div className="modal-prices">
                    <div>
                        <span>Aktuelles Gebot</span>
                        <strong>{formatiereZahl(auction.currentBid)} Coins</strong>
                    </div>
                    {auction.instantBuyPrice !== undefined && (
                        <div>
                            <span>Sofortkaufpreis</span>
                            <strong>{formatiereZahl(auction.instantBuyPrice)} Coins</strong>
                        </div>
                    )}
                    <div>
                        <span>Startgebot</span>
                        <strong>{formatiereZahl(auction.startBid)} Coins</strong>
                    </div>
                </div>

                <div className="modal-information">
                    <div><span>Kategorie</span><strong>{auction.category}</strong></div>
                    <div><span>Beginn</span><strong>{formatiereDatum(auction.startTime)}</strong></div>
                    <div><span>Ende</span><strong>{formatiereDatum(auction.endTime)}</strong></div>
                    {auction.highestBidder && <div><span>Höchstbietender</span><strong>{fktName(auction.highestBidder)}</strong></div>}
                    <div><span>Gebote</span><strong>{Object.keys(auction.bids).length}</strong></div>
                </div>

                {arrGebote.length > 0 && (
                    <div className="modal-bids">
                        <h3>Höchste Gebote</h3>
                        {arrGebote.map(([strName, dblBetrag]) => (
                            <div key={strName}><span>{fktName(strName)}</span><strong>{formatiereZahl(dblBetrag)} Coins</strong></div>
                        ))}
                    </div>
                )}

                {arrVerzauberungen.length > 0 && (
                    <div className="lore-section">
                        <h3>Verzauberungen</h3>
                        {arrVerzauberungen.map(([strName, intStufe]) => (
                            <div className="lore-line" key={strName}>{strName}: {intStufe}</div>
                        ))}
                    </div>
                )}

                {auction.item.lore.length > 0 && (
                    <div className="lore-section">
                        <h3>Item-Beschreibung</h3>
                        {auction.item.lore.map((strZeile, intIndex) => (
                            <div className="lore-line" key={intIndex}>{strZeile || " "}</div>
                        ))}
                    </div>
                )}

                <div className="modal-footer">
                    <span className="modal-status"><span className="status-dot" /> {auction.state}</span>
                    <button onClick={onClose}>Schließen</button>
                </div>
            </div>
        </div>
    );
}
