import { Routes, Route } from 'react-router-dom';
import BottomNav from './components/BottomNav';
import HomePage from './pages/HomePage';
import RoomsPage from './pages/RoomsPage';
import RoomDetailPage from './pages/RoomDetailPage';
import AddItemPage from './pages/AddItemPage';
import ItemDetailPage from './pages/ItemDetailPage';
import SearchPage from './pages/SearchPage';
import MorePage from './pages/MorePage';

export default function App() {
  return (
    <>
      <main style={{ flex: 1, maxWidth: 500, width: '100%', margin: '0 auto' }}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/rooms" element={<RoomsPage />} />
          <Route path="/rooms/:roomId" element={<RoomDetailPage />} />
          <Route path="/add" element={<AddItemPage />} />
          <Route path="/item/:itemId" element={<ItemDetailPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/more" element={<MorePage />} />
        </Routes>
      </main>
      <BottomNav />
    </>
  );
}
