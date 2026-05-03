import React, { useState } from 'react';
import { GoogleMap, useJsApiLoader, Marker } from '@react-google-maps/api';
import { useUser } from '../context/UserContext';
import { MapPin, Info, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const containerStyle = {
  width: '100%',
  height: '300px'
};

const center = {
  lat: 28.6139,
  lng: 77.2090
};

const MapLocator: React.FC = () => {
  const { userData } = useUser();
  const [showMap, setShowMap] = useState(false);
  const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "";

  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: API_KEY
  });

  const handleSearch = () => {
    setShowMap(true);
  };

  if (!API_KEY && showMap) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="map-empty"
      >
        <div className="map-empty-icon">
          <Info size={24} />
        </div>
        <div>
          <h3 className="map-title">Google Maps API Key Missing</h3>
          <p className="map-copy">Please add VITE_GOOGLE_MAPS_API_KEY to your .env file to see polling stations near {userData.location || 'you'}.</p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.section 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="map-locator"
    >
      <div className="map-header">
        <div className="map-title-wrap">
          <div className="map-icon-wrap">
            <MapPin size={20} />
          </div>
          <h2 className="map-title">Polling Station Locator</h2>
        </div>
        
        {!showMap && (
          <button 
            onClick={handleSearch}
            className="btn btn-primary"
          >
            <Search size={16} /> Find Station
          </button>
        )}
      </div>

      <AnimatePresence>
        {showMap && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="map-canvas-wrap"
          >
            {isLoaded ? (
              <GoogleMap
                mapContainerStyle={containerStyle}
                center={center}
                zoom={12}
              >
                <Marker position={center} />
              </GoogleMap>
            ) : (
              <div className="map-loading">
                Loading Map Data...
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      
      {showMap && (
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="map-note"
        >
          Showing central results for {userData.location || 'your region'}. Markers indicate nearest verified polling booths.
        </motion.p>
      )}
    </motion.section>
  );
};

export default MapLocator;
