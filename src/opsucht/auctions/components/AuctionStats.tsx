import type { Auction } from "../types/auction";
import { formatiereZahl } from "../utils/auctionUtils";

interface AuctionStatsProps {
    auctions: Auction[];
}

export default function AuctionStats({ auctions }: AuctionStatsProps) {
    const intGebote = auctions.reduce((intSumme, objAuktion) => intSumme + Object.keys(objAuktion.bids).length, 0);
    const intKategorien = new Set(auctions.map((objAuktion) => objAuktion.category)).size;

    return (
        <section className="stats-grid">
            <div className="stat-card">
                <div className="stat-top">
                    <span className="stat-label">Aktive Auktionen</span>
                    <span className="stat-icon purple">▦</span>
                </div>
                <div className="stat-value">{formatiereZahl(auctions.length)}</div>
                <div className="stat-description">Aktuell verfügbare Einträge</div>
            </div>

            <div className="stat-card">
                <div className="stat-top">
                    <span className="stat-label">Abgegebene Gebote</span>
                    <span className="stat-icon green">◉</span>
                </div>
                <div className="stat-value">{formatiereZahl(intGebote)}</div>
                <div className="stat-description">Über alle Auktionen</div>
            </div>

            <div className="stat-card">
                <div className="stat-top">
                    <span className="stat-label">Kategorien</span>
                    <span className="stat-icon blue">◇</span>
                </div>
                <div className="stat-value">{intKategorien}</div>
                <div className="stat-description">Unterschiedliche Kategorien</div>
            </div>
        </section>
    );
}
