
import { useSyncExternalStore } from "react";
import { ladeSpielerName } from "../api/playerNameApi";

interface CacheEintrag {
    n: string | null;
    t: number;
}

const STORAGE_KEY = "opsucht.spielernamen.v1";
const LNG_GUELTIG_MS = 7 * 24 * 3600 * 1000;
const LNG_UNBEKANNT_MS = 6 * 3600 * 1000;
const LNG_FEHLER_MS = 5 * 60 * 1000;
const LNG_ABSTAND_MS = 700;
const LNG_AKTUALISIERUNG_MS = 10 * 60 * 1000;
const INT_MAX_WARTESCHLANGE = 400;
const INT_MAX_AKTUALISIERUNG = 5;

const regUuid = /^[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}$/i;
const UUID_NULL = "00000000-0000-0000-0000-000000000000";

const objCache = new Map<string, CacheEintrag>();
const arrSchlange: string[] = [];
const setInSchlange = new Set<string>();
const setAbonnenten = new Set<() => void>();

let intVersion = 0;
let blnLaeuft = false;
let lngPauseBis = 0;
let intSpeicherTimer: number | undefined;
let blnGeladen = false;

export function istUuid(strWert: string): boolean {
    return regUuid.test(strWert);
}

function normalisiere(strUuid: string): string {
    const strRein = strUuid.replace(/-/g, "").toLowerCase();

    return `${strRein.slice(0, 8)}-${strRein.slice(8, 12)}-${strRein.slice(12, 16)}-${strRein.slice(16, 20)}-${strRein.slice(20)}`;
}

function ladeCache() {
    if (blnGeladen) return;
    blnGeladen = true;

    try {
        const strRoh = window.localStorage.getItem(STORAGE_KEY);

        if (!strRoh) return;

        const objDaten = JSON.parse(strRoh) as Record<string, CacheEintrag>;

        Object.entries(objDaten).forEach(([strUuid, objEintrag]) => {
            if (objEintrag && typeof objEintrag.t === "number") {
                objCache.set(normalisiere(strUuid), objEintrag);
            }
        });
    } catch (objFehler) {
        console.error(objFehler);
    }
}

function speichereCache() {
    window.clearTimeout(intSpeicherTimer);

    intSpeicherTimer = window.setTimeout(() => {
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(Object.fromEntries(objCache)));
        } catch (objFehler) {
            console.error(objFehler);
        }
    }, 500);
}

function benachrichtige() {
    intVersion++;
    setAbonnenten.forEach((fktAbonnent) => fktAbonnent());
}

function istFrisch(strUuid: string): boolean {
    const objEintrag = objCache.get(strUuid);

    if (!objEintrag) return false;

    const lngAlter = Date.now() - objEintrag.t;

    return lngAlter < (objEintrag.n ? LNG_GUELTIG_MS : LNG_UNBEKANNT_MS);
}

function wartet(lngMs: number): Promise<void> {
    return new Promise((fktFertig) => window.setTimeout(fktFertig, lngMs));
}

async function arbeiteSchlangeAb() {
    if (blnLaeuft) return;
    blnLaeuft = true;

    try {
        while (arrSchlange.length > 0) {
            const lngPause = lngPauseBis - Date.now();

            if (lngPause > 0) await wartet(lngPause);

            const strUuid = arrSchlange.shift() as string;

            try {
                const objAntwort = await ladeSpielerName(strUuid);

                if (objAntwort.strStatus !== "limit") {
                    setInSchlange.delete(strUuid);
                }

                if (objAntwort.strStatus === "ok") {
                    objCache.set(strUuid, { n: objAntwort.strName, t: Date.now() });
                    speichereCache();
                    benachrichtige();
                } else if (objAntwort.strStatus === "unbekannt") {
                    const objAlt = objCache.get(strUuid);

                    objCache.set(strUuid, {
                        n: objAlt?.n ?? null,
                        t: Date.now() - (objAlt?.n ? LNG_GUELTIG_MS - LNG_UNBEKANNT_MS : 0)
                    });

                    speichereCache();
                    benachrichtige();
                } else if (objAntwort.strStatus === "limit") {
                    lngPauseBis = Date.now() + objAntwort.lngWarteMs;
                    arrSchlange.unshift(strUuid);
                } else {
                    const objAlt = objCache.get(strUuid);

                    objCache.set(strUuid, {
                        n: objAlt?.n ?? null,
                        t: Date.now() - (objAlt?.n ? LNG_GUELTIG_MS - LNG_FEHLER_MS : LNG_UNBEKANNT_MS - LNG_FEHLER_MS)
                    });

                    speichereCache();
                }
            } catch (objFehler) {
                console.error("Fehler beim Laden des Spielernamens:", objFehler);
                setInSchlange.delete(strUuid);
            }

            await wartet(LNG_ABSTAND_MS);
        }
    } finally {
        blnLaeuft = false;

        if (arrSchlange.length > 0) {
            void arbeiteSchlangeAb();
        }
    }
}

export function fordereNamenAn(arrUuids: Array<string | undefined>) {
    ladeCache();

    arrUuids.forEach((strWert) => {
        if (!strWert || !istUuid(strWert)) return;

        const strUuid = normalisiere(strWert);

        if (strUuid === UUID_NULL) return;
        if (istFrisch(strUuid) || setInSchlange.has(strUuid)) return;
        if (arrSchlange.length >= INT_MAX_WARTESCHLANGE) return;

        arrSchlange.push(strUuid);
        setInSchlange.add(strUuid);
    });

    if (arrSchlange.length > 0) void arbeiteSchlangeAb();
}

function aktualisiereImHintergrund() {
    const lngJetzt = Date.now();

    const arrVeraltet = [...objCache.entries()]
        .filter(([strUuid, objEintrag]) => !setInSchlange.has(strUuid) && lngJetzt - objEintrag.t >= (objEintrag.n ? LNG_GUELTIG_MS : LNG_UNBEKANNT_MS))
        .sort((arrA, arrB) => arrA[1].t - arrB[1].t)
        .slice(0, INT_MAX_AKTUALISIERUNG)
        .map(([strUuid]) => strUuid);

    fordereNamenAn(arrVeraltet);
}

export function holeName(strWert: string | undefined): string {
    if (!strWert) return "Unbekannt";
    if (!istUuid(strWert)) return strWert;

    const strUuid = normalisiere(strWert);

    if (strUuid === UUID_NULL) return "Unbekannt";

    ladeCache();

    const strName = objCache.get(strUuid)?.n;

    return strName ?? "Unbekannt";
}

function abonniere(fktAbonnent: () => void) {
    setAbonnenten.add(fktAbonnent);

    return () => {
        setAbonnenten.delete(fktAbonnent);
    };
}

export function useSpielerNamen() {
    useSyncExternalStore(abonniere, () => intVersion);

    return holeName;
}

if (typeof window !== "undefined") {
    ladeCache();

    window.setInterval(aktualisiereImHintergrund, LNG_AKTUALISIERUNG_MS);
    window.setTimeout(aktualisiereImHintergrund, 5000);
}
