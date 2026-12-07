import {useEffect, useMemo, useState} from "react";
import type {Auction, AuctionSort, AuctionView} from "./types/auction";
import {useAuctions} from "./hooks/useAuctions";
import {filtereAuktionen} from "./utils/auctionUtils";
import AuctionList from "./components/AuctionList";
import AuctionDetails from "./components/AuctionDetails";
import AuctionStats from "./components/AuctionStats";
import AuctionFilters from "./components/AuctionFilters";
import AuctionStream from "./components/AuctionStream";
import "./auctions.css";

export default function AuctionsPage() {
    const {
        arrAuktionen,
        arrEreignisse,
        blnLaden,
        strFehler,
        blnVerbunden,
        dtmAktualisiert,
        ladeDaten,
        leereEreignisse
    } = useAuctions();
    const [objAuswahl, setObjAuswahl] = useState<Auction | null>(null);
    const [strAnsicht, setStrAnsicht] = useState<AuctionView>("market");
    const [strSuche, setStrSuche] = useState("");
    const [strKategorie, setStrKategorie] = useState("Alle");
    const [strSortierung, setStrSortierung] = useState<AuctionSort>("price-high");
    const [, setIntTakt] = useState(0);

    useEffect(() => {
        const intIntervall = window.setInterval(() => setIntTakt((intWert) => intWert + 1), 5000);
        return () => window.clearInterval(intIntervall);
    }, []);

    const arrKategorien = useMemo(
        () => [...new Set(arrAuktionen.map((objAuktion) => objAuktion.category))].sort(),
        [arrAuktionen]
    );

    const arrGefiltert = useMemo(
        () => filtereAuktionen(arrAuktionen, strSuche, strKategorie, strSortierung),
        [arrAuktionen, strSuche, strKategorie, strSortierung]
    );

    const zuruecksetzen = () => {
        setStrSuche("");
        setStrKategorie("Alle");
    };

    return (
        <div className="app">
            <aside className="sidebar">
                <div className="brand">
                    <div className="brand-icon">G</div>
                    <div>
                        <div className="brand-name">ghost<span>panel</span></div>
                        <div className="brand-subtitle">GAME MARKETPLACE</div>
                    </div>
                </div>

                <div className="sidebar-section">
                    <div className="sidebar-label">MENÜ</div>
                    <button className={strAnsicht === "market" ? "nav-item active" : "nav-item"}
                            onClick={() => setStrAnsicht("market")}>
                        <span className="nav-icon">▦</span>
                        Auktionshaus
                    </button>
                    <button className={strAnsicht === "stream" ? "nav-item active" : "nav-item"}
                            onClick={() => setStrAnsicht("stream")}>
                        <span className="nav-icon">◉</span>
                        Live-Stream
                        {arrEreignisse.length > 0 && <span className="nav-count">{arrEreignisse.length}</span>}
                    </button>
                    <button className="nav-item" onClick={() => {
                        setStrSortierung("ending");
                        setStrAnsicht("market");
                    }}>
                        <span className="nav-icon">◷</span>
                        Endet bald
                    </button>
                </div>

                <div className="sidebar-bottom">
                    <div className={blnVerbunden ? "connection-indicator" : "connection-indicator offline"}>
                        <span className="connection-dot"/>
                        <span>{blnVerbunden ? "Live verbunden" : "Verbinde..."}</span>
                    </div>
                    <div className="sidebar-version">ghostpanel · v1.0.0</div>
                </div>
            </aside>

            <main className="main-content">
                <header className="topbar">
                    <div className="breadcrumb">
                        <span>Marketplace</span>
                        <span className="breadcrumb-divider">/</span>
                        <strong>{strAnsicht === "market" ? "Auktionshaus" : "Live-Stream"}</strong>
                    </div>

                    <div className="topbar-right">
                        <div className="server-status">
                            <span className="status-dot"/>
                            OPSUCHT API
                        </div>
                        <div className="avatar">G</div>
                    </div>
                </header>

                <div className="content-wrapper">
                    <div className="view-tabs">
                        <button className={strAnsicht === "market" ? "active" : ""}
                                onClick={() => setStrAnsicht("market")}>Auktionshaus
                        </button>
                        <button className={strAnsicht === "stream" ? "active" : ""}
                                onClick={() => setStrAnsicht("stream")}>Live-Stream
                        </button>
                    </div>

                    <section className="welcome-section">
                        <div>
                            <div className="eyebrow"><span className="eyebrow-dot"/> LIVE MARKETPLACE</div>
                            <h1>Willkommen im <span>Auktionshaus.</span></h1>
                            <p>Entdecke aktuelle Angebote und behalte den Markt im Überblick.</p>
                        </div>
                        <div className="welcome-decoration">G.</div>
                    </section>

                    <AuctionStats auctions={arrAuktionen}/>

                    {strFehler && (
                        <div className="error-message">
                            <span>!</span>
                            {strFehler}
                            <button onClick={() => void ladeDaten()}>Erneut versuchen</button>
                        </div>
                    )}

                    {strAnsicht === "stream" ? (
                        <AuctionStream events={arrEreignisse} connected={blnVerbunden} onSelect={setObjAuswahl}
                                       onClear={leereEreignisse}/>
                    ) : (
                        <section className="marketplace-section">
                            <div className="section-heading">
                                <div>
                                    <div className="section-eyebrow">MARKTPLATZ</div>
                                    <h2>Aktuelle Angebote</h2>
                                    <p>Alle verfügbaren Auktionsangebote auf einen Blick.</p>
                                </div>

                                <button className="refresh-button" onClick={() => void ladeDaten()} disabled={blnLaden}>
                                    <span className={blnLaden ? "refresh-icon spinning" : "refresh-icon"}>↻</span>
                                    Aktualisieren
                                </button>
                            </div>

                            <AuctionFilters
                                search={strSuche}
                                category={strKategorie}
                                sort={strSortierung}
                                categories={arrKategorien}
                                onSearchChange={setStrSuche}
                                onCategoryChange={setStrKategorie}
                                onSortChange={setStrSortierung}
                            />

                            <div className="results-info">
                                <span><strong>{arrGefiltert.length}</strong> Angebote gefunden</span>
                                <span className="update-info">
                                    {dtmAktualisiert ? `Aktualisiert um ${dtmAktualisiert.toLocaleTimeString("de-DE")}` : "Warte auf Daten..."}
                                </span>
                            </div>

                            {blnLaden && arrAuktionen.length === 0 ? (
                                <div className="loading-state">
                                    <div className="loader"/>
                                    <span>Auktionsdaten werden geladen...</span>
                                </div>
                            ) : (
                                <AuctionList auctions={arrGefiltert} onSelect={setObjAuswahl} onReset={zuruecksetzen}/>
                            )}
                        </section>
                    )}

                    <footer className="footer">
                        <span>© 2026 ghostpanel. Alle Rechte vorbehalten.</span>
                        <span>Powered by OPSUCHT API</span>
                    </footer>
                </div>
            </main>

            {objAuswahl && <AuctionDetails auction={objAuswahl} onClose={() => setObjAuswahl(null)}/>}
        </div>
    );
}
