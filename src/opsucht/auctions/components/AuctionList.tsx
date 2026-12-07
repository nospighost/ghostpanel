import type { Auction } from "../types/auction";
import AuctionCard from "./AuctionCard";

interface AuctionListProps {
    auctions: Auction[];
    onSelect?: (objAuktion: Auction) => void;
    onReset?: () => void;
}

export default function AuctionList({ auctions, onSelect, onReset }: AuctionListProps) {
    if (auctions.length === 0) {
        return (
            <div className="empty-state">
                <div className="empty-icon">⌕</div>
                <h3>Keine Angebote gefunden</h3>
                <p>Versuche einen anderen Suchbegriff oder ändere deine Filter.</p>
                {onReset && <button onClick={onReset}>Filter zurücksetzen</button>}
            </div>
        );
    }

    return (
        <div className="auction-grid">
            {auctions.map((objAuktion) => (
                <AuctionCard key={objAuktion.uid} auction={objAuktion} onClick={() => onSelect?.(objAuktion)} />
            ))}
        </div>
    );
}
