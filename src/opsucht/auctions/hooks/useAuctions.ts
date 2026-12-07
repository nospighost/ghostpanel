import { useCallback, useEffect, useRef, useState } from "react";
import type { Auction, AuctionEventType, AuctionStreamEvent } from "../types/auction";
import { fordereNamenAn } from "../utils/playerNames";
import { ladeAktiveAuktionen, normalisiereAuktion, verbindeAuktionsStream } from "../api/auctionsApi";

const intMaxEreignisse = 200;

export function useAuctions() {
    const [arrAuktionen, setArrAuktionen] = useState<Auction[]>([]);
    const [arrEreignisse, setArrEreignisse] = useState<AuctionStreamEvent[]>([]);
    const [blnLaden, setBlnLaden] = useState(true);
    const [strFehler, setStrFehler] = useState<string | null>(null);
    const [blnVerbunden, setBlnVerbunden] = useState(false);
    const [dtmAktualisiert, setDtmAktualisiert] = useState<Date | null>(null);

    const refEreignisId = useRef(0);

    const fordereSpielerAn = useCallback((arrAuktionenNeu: Auction[]) => {
        const arrUuids: Array<string | undefined> = [];

        arrAuktionenNeu.forEach((objAuktion) => {
            arrUuids.push(objAuktion.seller, objAuktion.highestBidder, ...Object.keys(objAuktion.bids));
        });

        fordereNamenAn(arrUuids);
    }, []);

    const ladeDaten = useCallback(async () => {
        try {
            const arrDaten = await ladeAktiveAuktionen();
            setArrAuktionen(arrDaten);
            fordereSpielerAn([...arrDaten].sort((objA, objB) => objB.currentBid - objA.currentBid).slice(0, 60));
            setDtmAktualisiert(new Date());
            setStrFehler(null);
        } catch (objFehler) {
            setStrFehler("Die Auktionsdaten konnten nicht geladen werden. Bitte versuche es erneut.");
            console.error(objFehler);
        } finally {
            setBlnLaden(false);
        }
    }, [fordereSpielerAn]);

    const protokolliere = useCallback((strTyp: AuctionEventType, objAuktion: Auction) => {
        const objEreignis: AuctionStreamEvent = {
            id: ++refEreignisId.current,
            typ: strTyp,
            auction: objAuktion,
            zeit: Date.now()
        };

        setArrEreignisse((arrAlt) => [objEreignis, ...arrAlt].slice(0, intMaxEreignisse));
    }, []);

    const verarbeiteEvent = useCallback((strEvent: AuctionEventType, objDaten: unknown) => {
        if (strEvent === "stream.reset") {
            void ladeDaten();
            return;
        }

        if (strEvent === "auction.removed") {
            const objEntfernt = objDaten as { uid?: string } | string | null;
            const strUid = typeof objEntfernt === "string" ? objEntfernt : objEntfernt?.uid;

            if (strUid) {
                setArrAuktionen((arrAlt) => arrAlt.filter((objAuktion) => objAuktion.uid !== strUid));
            }

            return;
        }

        const objAuktion = normalisiereAuktion(objDaten);

        if (!objAuktion) return;

        protokolliere(strEvent, objAuktion);
        fordereSpielerAn([objAuktion]);
        setDtmAktualisiert(new Date());

        if (["auction.sold", "auction.expired", "auction.cancelled", "auction.instant_bought"].includes(strEvent)) {
            setArrAuktionen((arrAlt) => arrAlt.filter((objEintrag) => objEintrag.uid !== objAuktion.uid));
            return;
        }

        setArrAuktionen((arrAlt) => {
            const intIndex = arrAlt.findIndex((objEintrag) => objEintrag.uid === objAuktion.uid);

            if (intIndex === -1) {
                return [objAuktion, ...arrAlt];
            }

            const arrNeu = [...arrAlt];
            arrNeu[intIndex] = objAuktion;

            return arrNeu;
        });
    }, [ladeDaten, protokolliere, fordereSpielerAn]);

    useEffect(() => {
        void ladeDaten();

        const objStream = verbindeAuktionsStream(
            (strEvent, objDaten) => {
                setBlnVerbunden(true);
                verarbeiteEvent(strEvent, objDaten);
            },
            () => setBlnVerbunden(false),
            () => setBlnVerbunden(true)
        );

        return () => {
            objStream.close();
        };
    }, [ladeDaten, verarbeiteEvent]);

    const leereEreignisse = useCallback(() => setArrEreignisse([]), []);

    return {
        arrAuktionen,
        arrEreignisse,
        blnLaden,
        strFehler,
        blnVerbunden,
        dtmAktualisiert,
        ladeDaten,
        leereEreignisse
    };
}
