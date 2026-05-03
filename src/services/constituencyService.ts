export interface ConstituencyInfo {
  pincode: string;
  constituencyName: string;
  district: string;
  state: string;
  mlaName?: string;
  mpName?: string;
  pollingBoothArea: string;
  nearestElectionOffice: {
    name: string;
    address: string;
    distance: string;
  };
  coordinates?: {
    lat: number;
    lng: number;
  };
}

export interface ConstituencyError {
  error: string;
  message: string;
}

export async function getConstituencyInfo(pincode: string): Promise<ConstituencyInfo | ConstituencyError> {
  // Validate pincode format
  if (!/^\d{6}$/.test(pincode)) {
    return {
      error: 'INVALID_PINCODE',
      message: 'Pincode must be exactly 6 digits'
    };
  }

  try {
    // In a real implementation, this would call Claude AI API
    // For now, we'll simulate with mock data for common Indian pincodes
    const mockData: Record<string, ConstituencyInfo> = {
      '600001': {
        pincode: '600001',
        constituencyName: 'Chennai Central',
        district: 'Chennai',
        state: 'Tamil Nadu',
        mlaName: 'Dr. U. Nithyananda Rao',
        mpName: 'Dayanidhi Maran',
        pollingBoothArea: 'T. Nagar Government School',
        nearestElectionOffice: {
          name: 'Election Commission Office',
          address: 'Ripon Building, Chennai - 600003',
          distance: '2.5 km'
        },
        coordinates: { lat: 13.0827, lng: 80.2707 }
      },
      '110001': {
        pincode: '110001',
        constituencyName: 'Chandni Chowk',
        district: 'Central Delhi',
        state: 'Delhi',
        mlaName: 'Alka Lamba',
        mpName: 'Harsh Malhotra',
        pollingBoothArea: 'Town Hall Government School',
        nearestElectionOffice: {
          name: 'Chief Electoral Officer',
          address: 'ITO Building, New Delhi - 110002',
          distance: '1.2 km'
        },
        coordinates: { lat: 28.6444, lng: 77.2167 }
      },
      '400001': {
        pincode: '400001',
        constituencyName: 'Mumbai South',
        district: 'Mumbai City',
        state: 'Maharashtra',
        mlaName: 'Amin Patel',
        mpName: 'Arvind Sawant',
        pollingBoothArea: 'Marine Drive Municipal School',
        nearestElectionOffice: {
          name: 'Election Commission Office',
          address: 'Mantralaya, Mumbai - 400032',
          distance: '3.8 km'
        },
        coordinates: { lat: 18.9647, lng: 72.8258 }
      },
      '560001': {
        pincode: '560001',
        constituencyName: 'Bangalore Central',
        district: 'Bangalore Urban',
        state: 'Karnataka',
        mlaName: 'R. Ashoka',
        mpName: 'P. C. Mohan',
        pollingBoothArea: 'City Market Government School',
        nearestElectionOffice: {
          name: 'Chief Electoral Officer',
          address: 'MS Building, Bangalore - 560001',
          distance: '0.8 km'
        },
        coordinates: { lat: 12.9716, lng: 77.5946 }
      },
      '700001': {
        pincode: '700001',
        constituencyName: 'Kolkata North',
        district: 'Kolkata',
        state: 'West Bengal',
        mlaName: 'Rupa Bagchi',
        mpName: 'Santanu Thakur',
        pollingBoothArea: 'Shyambazar Government School',
        nearestElectionOffice: {
          name: 'Election Commission Office',
          address: 'Writer\'s Building, Kolkata - 700001',
          distance: '1.5 km'
        },
        coordinates: { lat: 22.5668, lng: 88.3639 }
      }
    };

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Return mock data if available, otherwise return error
    if (mockData[pincode]) {
      return mockData[pincode];
    }

    // For demo purposes, generate realistic mock data for any 6-digit pincode
    const states = ['Tamil Nadu', 'Delhi', 'Maharashtra', 'Karnataka', 'West Bengal', 'Uttar Pradesh', 'Gujarat', 'Rajasthan'];
    const districts = ['Central', 'North', 'South', 'East', 'West', 'Urban', 'Rural'];
    const constituencyNames = ['Central', 'North', 'South', 'East', 'West', 'Main', 'City', 'Town'];
    
    const randomState = states[Math.floor(Math.random() * states.length)];
    const randomDistrict = districts[Math.floor(Math.random() * districts.length)];
    const randomConstituency = constituencyNames[Math.floor(Math.random() * constituencyNames.length)];
    
    return {
      pincode,
      constituencyName: `${randomDistrict} ${randomConstituency}`,
      district: `${randomDistrict} District`,
      state: randomState,
      pollingBoothArea: 'Main Government School',
      nearestElectionOffice: {
        name: 'Election Commission Office',
        address: 'District Collector Office',
        distance: `${(Math.random() * 5 + 1).toFixed(1)} km`
      },
      coordinates: {
        lat: Math.random() * 10 + 15,
        lng: Math.random() * 20 + 70
      }
    };

  } catch (error) {
    return {
      error: 'API_ERROR',
      message: 'Failed to fetch constituency information. Please try again.'
    };
  }
}

export function openGoogleMaps(constituency: ConstituencyInfo) {
  if (constituency.coordinates) {
    const url = `https://www.google.com/maps/search/?api=1&query=${constituency.coordinates.lat},${constituency.coordinates.lng}`;
    window.open(url, '_blank');
  } else {
    // Fallback to search by constituency name
    const query = encodeURIComponent(`${constituency.constituencyName}, ${constituency.district}, ${constituency.state}`);
    const url = `https://www.google.com/maps/search/?api=1&query=${query}`;
    window.open(url, '_blank');
  }
}
