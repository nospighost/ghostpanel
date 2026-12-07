import type { AuctionSort } from "../types/auction";

interface AuctionFiltersProps {
    search: string;
    category: string;
    sort: AuctionSort;
    categories: string[];
    onSearchChange: (strWert: string) => void;
    onCategoryChange: (strWert: string) => void;
    onSortChange: (strWert: AuctionSort) => void;
}

export default function AuctionFilters({ search, category, sort, categories, onSearchChange, onCategoryChange, onSortChange }: AuctionFiltersProps) {
    return (
        <div className="filter-bar">
            <div className="search-wrapper">
                <span className="search-icon">⌕</span>
                <input type="text" placeholder="Nach Items suchen..." value={search} onChange={(objEreignis) => onSearchChange(objEreignis.target.value)} />
                {search && <button className="clear-search" onClick={() => onSearchChange("")}>×</button>}
            </div>

            <select value={category} onChange={(objEreignis) => onCategoryChange(objEreignis.target.value)}>
                <option value="Alle">Alle Kategorien</option>
                {categories.map((strKategorie) => <option key={strKategorie} value={strKategorie}>{strKategorie.replaceAll("_", " ")}</option>)}
            </select>

            <select value={sort} onChange={(objEreignis) => onSortChange(objEreignis.target.value as AuctionSort)}>
                <option value="newest">Neueste zuerst</option>
                <option value="ending">Endet zuerst</option>
                <option value="price-low">Preis aufsteigend</option>
                <option value="price-high">Preis absteigend</option>
            </select>
        </div>
    );
}
