import type { Auction, AuctionSort } from "../types/auction";

const arrAusgeschlossen = ["SWORD", "AXE", "MACE", "BOW", "CROSSBOW", "TRIDENT"];

export function istAnzeigbar(strMaterial: string): boolean {
    const strGross = strMaterial.toUpperCase();
    return !arrAusgeschlossen.some((strTyp) => strGross.includes(strTyp));
}

export function formatiereZahl(dblBetrag: number): string {
    return new Intl.NumberFormat("de-DE", { maximumFractionDigits: 0 }).format(dblBetrag);
}

export function formatiereGeld(dblBetrag: number): string {
    return formatiereZahl(dblBetrag) + " Coins";
}

export function formatiereDatum(strDatum: string): string {
    return new Intl.DateTimeFormat("de-DE", {
        day: "2-digit",
        month: "2-digit",
        hour: "2-digit",
        minute: "2-digit"
    }).format(new Date(strDatum));
}

export function berechneRestzeit(strEndzeit: string): string {
    const lngRest = new Date(strEndzeit).getTime() - Date.now();

    if (lngRest <= 0) return "Beendet";

    const lngStunden = Math.floor(lngRest / 3600000);
    const lngMinuten = Math.floor((lngRest % 3600000) / 60000);

    if (lngStunden >= 24) return `${Math.floor(lngStunden / 24)} Tage ${lngStunden % 24} Std.`;
    if (lngStunden === 0) return `${lngMinuten} Min.`;

    return `${lngStunden} Std. ${lngMinuten} Min.`;
}

export function formatiereVorZeit(lngZeit: number): string {
    const lngSekunden = Math.max(0, Math.floor((Date.now() - lngZeit) / 1000));

    if (lngSekunden < 5) return "gerade eben";
    if (lngSekunden < 60) return `vor ${lngSekunden} Sek.`;
    if (lngSekunden < 3600) return `vor ${Math.floor(lngSekunden / 60)} Min.`;

    return `vor ${Math.floor(lngSekunden / 3600)} Std.`;
}

export function filtereAuktionen(arrAuktionen: Auction[], strSuche: string, strKategorie: string, strSortierung: AuctionSort): Auction[] {
    let arrErgebnis = [...arrAuktionen];
    const strBegriff = strSuche.trim().toLowerCase();

    if (strBegriff) {
        arrErgebnis = arrErgebnis.filter((objAuktion) =>
            objAuktion.item.displayName.toLowerCase().includes(strBegriff) ||
            objAuktion.item.material.toLowerCase().includes(strBegriff)
        );
    }

    if (strKategorie !== "Alle") {
        arrErgebnis = arrErgebnis.filter((objAuktion) => objAuktion.category === strKategorie);
    }

    const fktZeit = (strWert: string) => new Date(strWert).getTime();

    switch (strSortierung) {
        case "newest":
            arrErgebnis.sort((objA, objB) => fktZeit(objB.startTime) - fktZeit(objA.startTime));
            break;
        case "ending":
            arrErgebnis.sort((objA, objB) => fktZeit(objA.endTime) - fktZeit(objB.endTime));
            break;
        case "price-low":
            arrErgebnis.sort((objA, objB) => objA.currentBid - objB.currentBid);
            break;
        case "price-high":
            arrErgebnis.sort((objA, objB) => objB.currentBid - objA.currentBid);
            break;
    }

    return arrErgebnis;
}
