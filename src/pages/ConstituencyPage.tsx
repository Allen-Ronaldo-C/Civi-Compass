import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Search, Navigation, ExternalLink, CheckCircle, AlertCircle, Building2, Users, Phone } from 'lucide-react';
import { getConstituencyInfo, openGoogleMaps } from '../services/constituencyService';
import { useT } from '../hooks/useT';

export const ConstituencyPage: React.FC = () => {
  const { t } = useT();
  const [pincode, setPincode] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string>('');
  const [isValid, setIsValid] = useState<boolean | null>(null);

  const validatePincode = (value: string) => {
    const isValidPincode = /^\d{6}$/.test(value);
    setIsValid(value.length === 0 ? null : isValidPincode);
    return isValidPincode;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;

    setLoading(true);
    setError('');

    try {
      const data = await getConstituencyInfo(pincode);
      setResult(data);
      if (data && 'constituencyName' in data) {
        openGoogleMaps(data);
      }
    } catch (err) {
      setError(t('const_invalid'));
    } finally {
      setLoading(false);
    }
  };

  const handlePincodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    if (value.length <= 6) {
      setPincode(value);
      validatePincode(value);
    }
  };

  return (
    <div className="constituency-page">
      {/* HERO SECTION */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="constituency-hero"
      >
        <div className="constituency-hero-icon">
          <MapPin size={48} />
        </div>
        <h1 className="constituency-title">{t('const_title')}</h1>
        <p className="constituency-subtitle">{t('const_subtitle')}</p>
      </motion.div>

      {/* SEARCH CARD */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
        className="constituency-container"
      >
        <motion.form
          onSubmit={handleSubmit}
          className="constituency-form"
        >
          <div className="pincode-input-group">
            <label htmlFor="pincode" className="pincode-label">
              {t('const_input')}
            </label>
            <div className="pincode-input-wrapper">
              <div className="pincode-icon">
                <Search size={20} />
              </div>
              <input
                id="pincode"
                type="text"
                value={pincode}
                onChange={handlePincodeChange}
                placeholder={t('const_input')}
                maxLength={6}
                pattern="[0-9]*"
                inputMode="numeric"
                autoComplete="off"
                required
                className={`pincode-input ${isValid === false ? 'invalid' : ''} ${isValid ? 'valid' : ''}`}
              />
              <div className="pincode-char-count">
                {pincode.length}/6
              </div>
            </div>
            <AnimatePresence>
              {isValid === false && (
                <motion.p
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="pincode-error"
                >
                  {t('const_invalid')}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
          <motion.button
            type="submit"
            className="constituency-btn"
            disabled={!isValid || loading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {loading ? (
              <>
                <Navigation className="animate-spin" size={20} />
                {t('const_loading')}
              </>
            ) : (
              <>
                <Navigation size={20} />
                {t('const_btn')}
              </>
            )}
          </motion.button>
        </motion.form>

        {/* ERROR STATE */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="constituency-error"
            >
              <div className="error-icon">
                <AlertCircle size={24} />
              </div>
              <div className="error-content">
                <h3>{t('error_title')}</h3>
                <p>{t('error_desc')}</p>
                <button onClick={() => setError('')} className="error-retry">
                  {t('error_retry')}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* RESULTS SECTION */}
        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="constituency-result"
            >
              <div className="result-card">
                <div className="result-header">
                  <h3 className="result-title">{t('const_title')}</h3>
                  <div className="result-badge">
                    <CheckCircle size={16} />
                    Verified
                  </div>
                </div>
                
                <div className="result-section">
                  <div className="result-item">
                    <div className="result-icon">
                      <Building2 size={20} />
                    </div>
                    <div className="result-content">
                      <h4>{t('const_constituency')}</h4>
                      <p>{result.constituencyName}</p>
                    </div>
                  </div>
                  
                  <div className="result-item">
                    <div className="result-icon">
                      <MapPin size={20} />
                    </div>
                    <div className="result-content">
                      <h4>{t('const_district')}</h4>
                      <p>{result.district}, {result.state}</p>
                    </div>
                  </div>
                  
                  <div className="result-item">
                    <div className="result-icon">
                      <Users size={20} />
                    </div>
                    <div className="result-content">
                      <h4>{t('const_mla')}</h4>
                      <p>{result.mlaName}</p>
                    </div>
                  </div>
                  
                  <div className="result-item">
                    <div className="result-icon">
                      <Users size={20} />
                    </div>
                    <div className="result-content">
                      <h4>{t('const_mp')}</h4>
                      <p>{result.mpName}</p>
                    </div>
                  </div>
                  
                  <div className="result-item">
                    <div className="result-icon">
                      <MapPin size={20} />
                    </div>
                    <div className="result-content">
                      <h4>{t('const_booth')}</h4>
                      <p>{result.pollingBoothArea}</p>
                    </div>
                  </div>
                  
                  <div className="result-item">
                    <div className="result-icon">
                      <Phone size={20} />
                    </div>
                    <div className="result-content">
                      <h4>{t('const_ec_office')}</h4>
                      <p>{result.ecOffice}</p>
                    </div>
                  </div>
                </div>
                
                <div className="result-actions">
                  <motion.button
                    onClick={() => openGoogleMaps(result)}
                    className="maps-btn"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <ExternalLink size={16} />
                    {t('const_maps_btn')}
                  </motion.button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};
