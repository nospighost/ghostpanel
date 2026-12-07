import type { Auction } from "../types/auction";
import { berechneRestzeit, formatiereZahl } from "../utils/auctionUtils";

interface AuctionCardProps {
    auction: Auction;
    onClick?: () => void;
}

export default function AuctionCard({ auction, onClick }: AuctionCardProps) {
    return (
        <article className="auction-card" onClick={onClick}>
            <div className="auction-image-area">
                <div className="auction-badge">
                    <span className="status-dot" />
                    AKTIV
                </div>
                <div className="item-amount">x{auction.item.amount}</div>
                {auction.item.icon ? (
                    <img className="item-image" src={auction.item.icon} alt={auction.item.displayName} loading="lazy" />
                ) : (
                    <div className="item-placeholder">◇</div>
                )}
            </div>

            <div className="auction-card-content">
                <div className="item-category">{auction.category.replaceAll("_", " ")}</div>
                <h3>{auction.item.displayName}</h3>
                <div className="item-material">{auction.item.material}</div>

                <div className="auction-divider" />

                <div className="price-row">
                    <div>
                        <div className="price-label">Aktuelles Gebot</div>
                        <div className="price-value">{formatiereZahl(auction.currentBid)} <span>Coins</span></div>
                    </div>
                    <div className="end-time">
                        <div className="price-label">Endet in</div>
                        <div className="time-value">{berechneRestzeit(auction.endTime)}</div>
                    </div>
                </div>

                {auction.instantBuyPrice !== undefined && (
                    <div className="instant-buy">
                        <span>Sofortkauf</span>
                        <strong>{formatiereZahl(auction.instantBuyPrice)} Coins</strong>
                    </div>
                )}

                <button className="details-button" onClick={(objEreignis) => { objEreignis.stopPropagation(); onClick?.(); }}>
                    Details ansehen <span>→</span>
                </button>
            </div>
        </article>
    );
}
