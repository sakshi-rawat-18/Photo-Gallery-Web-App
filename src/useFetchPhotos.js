import { useState, useEffect } from 'react';

export const useFetchPhotos = () => {
  // I need to keep track of 3 things: the photos, if it's loading, and if there's an error.
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPhotos = async () => {
      try {
        // Go to the internet and grab exactly 30 photos
        const response = await fetch('https://picsum.photos/v2/list?page=1&limit=30');
        
        // If the internet is broken, throw an error
        if (!response.ok) {
          throw new Error('Failed to fetch photos');
        }
        
        // Translate the response into data we can use
        const data = await response.json();
        setPhotos(data); // Save the photos
        setLoading(false); // Tell the app we are done loading
      } catch (err) {
        setError(err.message); // Save the error message
        setLoading(false); // Tell the app we are done loading
      }
    };

    fetchPhotos(); // Run the function we just built
  }, []); // The empty brackets mean "only do this once when the app opens"

  // Hand these 3 things back to our main App
  return { photos, loading, error };
};