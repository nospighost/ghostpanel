import { BrowserRouter, Route, Routes } from "react-router-dom";
import ServerPage from "./ServerPage";
import AuctionsPage from "./opsucht/auctions/AuctionsPage";

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<ServerPage />} />
                <Route path="/opsucht/auctions" element={<AuctionsPage />} />
            </Routes>
        </BrowserRouter>
    );
}
