import React, { useState } from 'react';
import { useUser, type UserData } from '../context/UserContext';
import { useT } from '../hooks/useT';
import { UserCheck, MapPin, CreditCard, Home, Info } from 'lucide-react';
import { motion } from 'framer-motion';

const UserForm: React.FC = () => {
  const { userData, setUserData, updateProgress, isHighContrast } = useUser();
  const { t } = useT();
  const [errors, setErrors] = useState<Partial<Record<keyof UserData, string>>>({});

  const validate = () => {
    const newErrors: Partial<Record<keyof UserData, string>> = {};
    if (!userData.age) newErrors.age = t('error_required');
    else if (parseInt(userData.age) < 0 || parseInt(userData.age) > 120) newErrors.age = t('error_age');
    
    if (!userData.location) newErrors.location = t('error_required');
    if (!userData.residency) newErrors.residency = t('error_required');
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setUserData(prev => ({ ...prev, [name]: value }));
    
    // Update progress based on filled fields
    const fields = Object.values({ ...userData, [name]: value }).filter(Boolean).length;
    updateProgress(Math.min(100, Math.floor((fields / 4) * 40)));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      updateProgress(50);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="user-form-wrap">
      <motion.section 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="user-form-card"
      >
        <div className="section-head">
          <div className="section-icon">
            <UserCheck size={20} />
          </div>
          <h2 className="section-title">{t('user_context')}</h2>
        </div>

        <motion.form 
          variants={containerVariants}
          initial="hidden"
          animate="show"
          onSubmit={handleSubmit} 
          className="form-grid"
        >
          <motion.div variants={itemVariants} className="form-field">
            <label className="form-label">
              <Info size={14} className="icon-accent" /> {t('age')}
            </label>
            <input 
              type="number" 
              name="age"
              value={userData.age}
              onChange={handleChange}
              placeholder="e.g. 25"
              className={`form-control ${isHighContrast ? 'form-control--contrast' : ''} ${errors.age ? 'form-control--error' : ''}`}
              aria-label={t('age')}
            />
            {errors.age && <p className="form-error">{errors.age}</p>}
          </motion.div>

          <motion.div variants={itemVariants} className="form-field">
            <label className="form-label">
              <MapPin size={14} className="icon-accent" /> {t('location')}
            </label>
            <input 
              type="text" 
              name="location"
              value={userData.location}
              onChange={handleChange}
              placeholder="e.g. New Delhi"
              className={`form-control ${isHighContrast ? 'form-control--contrast' : ''} ${errors.location ? 'form-control--error' : ''}`}
              aria-label={t('location')}
            />
          </motion.div>

          <motion.div variants={itemVariants} className="form-field">
            <label className="form-label">
              <CreditCard size={14} className="icon-accent" /> {t('voter_id')}
            </label>
            <select 
              name="voterIdStatus"
              value={userData.voterIdStatus}
              onChange={handleChange}
              className={`form-control ${isHighContrast ? 'form-control--contrast' : ''}`}
              aria-label={t('voter_id')}
            >
              <option value="no">No, I don't have one</option>
              <option value="yes">Yes, I have it</option>
              <option value="lost">I lost my ID</option>
            </select>
          </motion.div>

          <motion.div variants={itemVariants} className="form-field">
            <label className="form-label">
              <Home size={14} className="icon-accent" /> {t('residency')}
            </label>
            <input 
              type="text" 
              name="residency"
              value={userData.residency}
              onChange={handleChange}
              placeholder="e.g. Resident for 5 years"
              className={`form-control ${isHighContrast ? 'form-control--contrast' : ''}`}
              aria-label={t('residency')}
            />
          </motion.div>

          <motion.button 
            variants={itemVariants}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            className="btn btn-primary form-submit"
          >
            {t('validate')}
          </motion.button>
        </motion.form>
      </motion.section>
    </div>
  );
};

export default UserForm;
