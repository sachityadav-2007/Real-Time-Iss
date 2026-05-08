import axios from 'axios';

const ISS_BASE_URL = 'http://api.open-notify.org';

export const fetchISSLocation = async () => {
  try {
    const response = await axios.get(`${ISS_BASE_URL}/iss-now.json`);
    return {
      latitude: parseFloat(response.data.iss_position.latitude),
      longitude: parseFloat(response.data.iss_position.longitude),
      timestamp: response.data.timestamp,
    };
  } catch (error) {
    console.error('Error fetching ISS location:', error);
    throw error;
  }
};

export const fetchPeopleInSpace = async () => {
  try {
    const response = await axios.get(`${ISS_BASE_URL}/astros.json`);
    return {
      count: response.data.number,
      people: response.data.people,
    };
  } catch (error) {
    console.error('Error fetching people in space:', error);
    throw error;
  }
};

/**
 * Reverse geocoding to get the nearest place name.
 * Using Nominatim (OpenStreetMap) which is free but has rate limits.
 * In a real production app, you might use a paid service like Google Maps or Mapbox.
 */
export const fetchLocationName = async (lat, lon) => {
  try {
    const response = await axios.get(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10&addressdetails=1`
    );
    if (response.data && response.data.display_name) {
      return response.data.display_name;
    }
    return 'Over the Ocean';
  } catch (error) {
    // If it fails (rate limit or ocean), return generic
    return 'Over the Ocean / Unknown';
  }
};
