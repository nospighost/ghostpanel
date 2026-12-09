import "./ServerPage.css";

export default function ServerPage() {
    return (
        <main className="server-page">
            <header className="server-page__header">
                <p className="server-page__eyebrow">GHOSTPANEL / SERVER</p>
                <h1>Serveransicht</h1>
            </header>

            <section className="server-card" aria-labelledby="server-card-title">
                <div className="server-card__heading">
                    <div>
                        <p className="server-card__label">MINECRAFT JAVA EDITION</p>
                        <h2 id="server-card-title">plaxia.net</h2>
                    </div>
                    <span className="server-card__icon" aria-hidden="true">▣</span>
                </div>

                <iframe
                    className="server-card__embed"
                    src="https://mc-api.io/embed/server?host=plaxia.net&amp;edition=JAVA"
                    width="420"
                    height="165"
                    loading="lazy"
                    title="Minecraft server status for java.plaxia.net"
                />
            </section>
        </main>
    );
}
