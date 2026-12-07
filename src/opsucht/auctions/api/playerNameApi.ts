const PLAYER_API_URL = "https://playerdb.co/api/player/minecraft";

export type NameAntwort =
    | { strStatus: "ok"; strName: string }
    | { strStatus: "unbekannt" }
    | { strStatus: "limit"; lngWarteMs: number }
    | { strStatus: "fehler" };

export async function ladeSpielerName(strUuid: string): Promise<NameAntwort> {
    try {
        const objAntwort = await fetch(`${PLAYER_API_URL}/${strUuid}`, {
            headers: { Accept: "application/json" }
        });

        if (objAntwort.status === 429) {
            const intSekunden = Number(objAntwort.headers.get("Retry-After"));
            return { strStatus: "limit", lngWarteMs: (Number.isFinite(intSekunden) && intSekunden > 0 ? intSekunden : 60) * 1000 };
        }

        if (objAntwort.status === 400 || objAntwort.status === 404) {
            return { strStatus: "unbekannt" };
        }

        if (!objAntwort.ok) {
            return { strStatus: "fehler" };
        }

        const objDaten = await objAntwort.json();
        const strName: unknown = objDaten?.data?.player?.username;

        if (typeof strName === "string" && strName.length > 0) {
            return { strStatus: "ok", strName };
        }

        return { strStatus: "unbekannt" };
    } catch (objFehler) {
        console.error(objFehler);
        return { strStatus: "fehler" };
    }
}
