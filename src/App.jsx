import { useFetchPhotos } from './useFetchPhotos';
import { useReducer, useEffect, useState, useMemo, useCallback } from 'react'; 

const favouritesReducer = (state, action) => {
  switch (action.type) {
    case 'ADD_FAVOURITE':
      return [...state, action.payload];
    case 'REMOVE_FAVOURITE':
      return state.filter((id) => id !== action.payload);
    default:
      return state;
  }
};

function App() {
  const { photos, loading, error } = useFetchPhotos();
  
  // --- THE SEARCH STATE ---
  // This keeps track of what the user is typing in the box
  const [searchQuery, setSearchQuery] = useState('');

  const [favourites, dispatch] = useReducer(
    favouritesReducer, 
    [],
    (initial) => {
      const saved = localStorage.getItem('celebrare_favourites');
      return saved ? JSON.parse(saved) : initial;
    }
  );

  useEffect(() => {
    localStorage.setItem('celebrare_favourites', JSON.stringify(favourites));
  }, [favourites]);

  const toggleFavourite = (id) => {
    if (favourites.includes(id)) {
      dispatch({ type: 'REMOVE_FAVOURITE', payload: id });
    } else {
      dispatch({ type: 'ADD_FAVOURITE', payload: id });
    }
  };

 
  // 1. useCallback: Memorizes this function. 
  
  const handleSearch = useCallback((e) => {
    setSearchQuery(e.target.value);
  }, []);

  // 2. useMemo: Memorizes the math. 
  
  const filteredPhotos = useMemo(() => {
    // If the search bar is empty, just show all the photos
    if (!searchQuery) return photos; 
    
    return photos.filter((photo) =>
      photo.author.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [photos, searchQuery]);

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold mb-6 text-center text-gray-800">
        Celebrare Gallery
      </h1>

      {/* --- THE SEARCH BAR UI --- */}
      <div className="max-w-md mx-auto mb-8">
        <input
          type="text"
          placeholder="Search by author name..."
          value={searchQuery}
          onChange={handleSearch}
          className="w-full p-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {loading && <p className="text-center text-xl text-gray-500">Loading awesome photos...</p>}
      {error && <p className="text-center text-red-500 font-bold">Error: {error}</p>}

      {!loading && !error && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* IMPORTANT: now map over 'filteredPhotos' instead of the raw 'photos' */}
          {filteredPhotos.map((photo) => {
            const isFav = favourites.includes(photo.id);

            return (
              <div key={photo.id} className="bg-white border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition">
                <img
                  src={photo.download_url}
                  alt={photo.author}
                  className="w-full h-48 object-cover"
                />
                
                <div className="p-4 flex justify-between items-center">
                  <p className="font-semibold text-gray-700 truncate pr-2">
                    {photo.author}
                  </p>
                  
                  <button 
                    onClick={() => toggleFavourite(photo.id)}
                    className="text-2xl transition transform hover:scale-110"
                  >
                    {isFav ? '❤️' : '🤍'}
                  </button>
                </div>
              </div>
            );
          })}

          {/* If anybody search for a name that doesn't exist, show this message */}
          {filteredPhotos.length === 0 && (
            <p className="text-center text-gray-500 col-span-full">
              No photos found for "{searchQuery}".
            </p>
          )}
          
        </div>
      )}
    </div>
  );
}

export default App;