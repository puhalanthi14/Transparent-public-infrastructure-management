/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface CityInfo {
  name: string;
  wards: string[];
}

export interface DistrictInfo {
  name: string;
  cities: CityInfo[];
}

export interface StateUTInfo {
  name: string;
  isUT: boolean;
  districts: DistrictInfo[];
}

export const INDIA_HIERARCHY: StateUTInfo[] = [
  {
    name: "Andhra Pradesh",
    isUT: false,
    districts: [
      {
        name: "Visakhapatnam",
        cities: [
          { name: "Visakhapatnam City", wards: ["Ward 1 (Madhurawada)", "Ward 2 (Gajuwaka)", "Ward 3 (MVP Colony)"] },
          { name: "Anakapalle", wards: ["Ward 1 (Main Road)", "Ward 2 (Gowri Nagar)"] }
        ]
      },
      {
        name: "Guntur",
        cities: [
          { name: "Guntur Municipal Corp", wards: ["Ward 4 (Arundelpet)", "Ward 5 (Broadipet)", "Ward 6 (Koretepadu)"] }
        ]
      },
      {
        name: "Krishna",
        cities: [
          { name: "Vijayawada", wards: ["Ward 10 (Benz Circle)", "Ward 11 (One Town)", "Ward 12 (Governorpet)"] }
        ]
      }
    ]
  },
  {
    name: "Arunachal Pradesh",
    isUT: false,
    districts: [
      {
        name: "Papum Pare",
        cities: [
          { name: "Itanagar", wards: ["Ward A (Ganga)", "Ward B (Niti Vihar)", "Ward C (Chimpu)"] }
        ]
      },
      {
        name: "West Kameng",
        cities: [
          { name: "Bomdila", wards: ["Ward 1 (Market Area)", "Ward 2 (Gontse Gaden)"] }
        ]
      }
    ]
  },
  {
    name: "Assam",
    isUT: false,
    districts: [
      {
        name: "Kamrup Metropolitan",
        cities: [
          { name: "Guwahati", wards: ["Ward 5 (Dispur)", "Ward 6 (Paltan Bazaar)", "Ward 7 (Ganeshguri)"] }
        ]
      },
      {
        name: "Cachar",
        cities: [
          { name: "Silchar", wards: ["Ward 1 (Tarapur)", "Ward 2 (Malugram)"] }
        ]
      }
    ]
  },
  {
    name: "Bihar",
    isUT: false,
    districts: [
      {
        name: "Patna",
        cities: [
          { name: "Patna City", wards: ["Ward 12 (Kankarbagh)", "Ward 13 (Patliputra Colony)", "Ward 14 (Fraser Road)"] }
        ]
      },
      {
        name: "Gaya",
        cities: [
          { name: "Gaya Town", wards: ["Ward 1 (Bodhgaya Road)", "Ward 2 (Manpur)"] }
        ]
      }
    ]
  },
  {
    name: "Chhattisgarh",
    isUT: false,
    districts: [
      {
        name: "Raipur",
        cities: [
          { name: "Raipur City", wards: ["Ward 8 (Civil Lines)", "Ward 9 (Shankar Nagar)", "Ward 10 (Tatibandh)"] }
        ]
      },
      {
        name: "Durg",
        cities: [
          { name: "Bhilai", wards: ["Ward A (Sector 6)", "Ward B (Sector 10)"] }
        ]
      }
    ]
  },
  {
    name: "Goa",
    isUT: false,
    districts: [
      {
        name: "North Goa",
        cities: [
          { name: "Panaji", wards: ["Ward 1 (Campal)", "Ward 2 (Altinho)", "Ward 3 (Fontainhas)"] }
        ]
      },
      {
        name: "South Goa",
        cities: [
          { name: "Margao", wards: ["Ward A (Fatorda)", "Ward B (Aquem)"] }
        ]
      }
    ]
  },
  {
    name: "Gujarat",
    isUT: false,
    districts: [
      {
        name: "Ahmedabad",
        cities: [
          { name: "Ahmedabad City", wards: ["Ward 15 (Navrangpura)", "Ward 16 (Satellite)", "Ward 17 (Vastrapur)"] }
        ]
      },
      {
        name: "Surat",
        cities: [
          { name: "Surat Municipal Corp", wards: ["Ward 1 (Adajan)", "Ward 2 (Varachha)"] }
        ]
      }
    ]
  },
  {
    name: "Haryana",
    isUT: false,
    districts: [
      {
        name: "Gurugram",
        cities: [
          { name: "Gurugram Hub", wards: ["Ward 21 (DLF Phase 3)", "Ward 22 (Sector 56)", "Ward 23 (Sohna Road)"] }
        ]
      },
      {
        name: "Faridabad",
        cities: [
          { name: "Faridabad City", wards: ["Ward 1 (Sector 15)", "Ward 2 (NIT Faridabad)"] }
        ]
      }
    ]
  },
  {
    name: "Himachal Pradesh",
    isUT: false,
    districts: [
      {
        name: "Shimla",
        cities: [
          { name: "Shimla Town", wards: ["Ward 3 (The Mall)", "Ward 4 (Chotta Shimla)", "Ward 5 (Sanjauli)"] }
        ]
      },
      {
        name: "Kangra",
        cities: [
          { name: "Dharamshala", wards: ["Ward 1 (McLeodGanj)", "Ward 2 (Kotwali Bazar)"] }
        ]
      }
    ]
  },
  {
    name: "Jharkhand",
    isUT: false,
    districts: [
      {
        name: "Ranchi",
        cities: [
          { name: "Ranchi City", wards: ["Ward 18 (Kanke Road)", "Ward 19 (Lalpur)", "Ward 20 (Morabadi)"] }
        ]
      },
      {
        name: "East Singhbhum",
        cities: [
          { name: "Jamshedpur", wards: ["Ward 1 (Bistupur)", "Ward 2 (Sakchi)"] }
        ]
      }
    ]
  },
  {
    name: "Karnataka",
    isUT: false,
    districts: [
      {
        name: "Bengaluru Urban",
        cities: [
          { name: "Bengaluru Metro", wards: ["Ward 112 (Indiranagar)", "Ward 150 (Bellandur)", "Ward 174 (HSR Layout)", "Ward 192 (Whitefield)"] }
        ]
      },
      {
        name: "Mysuru",
        cities: [
          { name: "Mysuru City", wards: ["Ward 4 (Gokulam)", "Ward 5 (Vijayanagar)"] }
        ]
      }
    ]
  },
  {
    name: "Kerala",
    isUT: false,
    districts: [
      {
        name: "Ernakulam",
        cities: [
          { name: "Kochi Hub", wards: ["Ward 2 (Fort Kochi)", "Ward 3 (Edappally)", "Ward 4 (Kadavanthra)"] }
        ]
      },
      {
        name: "Thiruvananthapuram",
        cities: [
          { name: "Thiruvananthapuram Corp", wards: ["Ward 5 (Kowdiar)", "Ward 6 (Pattom)"] }
        ]
      }
    ]
  },
  {
    name: "Madhya Pradesh",
    isUT: false,
    districts: [
      {
        name: "Indore",
        cities: [
          { name: "Indore City", wards: ["Ward 1 (Vijay Nagar)", "Ward 2 (Palasia)", "Ward 3 (Rajwada)"] }
        ]
      },
      {
        name: "Bhopal",
        cities: [
          { name: "Bhopal Hub", wards: ["Ward A (Arera Colony)", "Ward B (MP Nagar)"] }
        ]
      }
    ]
  },
  {
    name: "Maharashtra",
    isUT: false,
    districts: [
      {
        name: "Pune",
        cities: [
          { name: "Pune City", wards: ["Ward 12 (Shivajinagar)", "Ward 18 (Kothrud)", "Ward 25 (Aundh)"] }
        ]
      },
      {
        name: "Mumbai City",
        cities: [
          { name: "Mumbai South", wards: ["Ward 4 (Colaba)", "Ward 5 (Malabar Hill)", "Ward 6 (Fort)"] }
        ]
      },
      {
        name: "Nagpur",
        cities: [
          { name: "Nagpur Town", wards: ["Ward A (Dharampeth)", "Ward B (Sitabuldi)"] }
        ]
      }
    ]
  },
  {
    name: "Manipur",
    isUT: false,
    districts: [
      {
        name: "Imphal West",
        cities: [
          { name: "Imphal City", wards: ["Ward 1 (Khuman Lampak)", "Ward 2 (Lairikyengbam)"] }
        ]
      }
    ]
  },
  {
    name: "Meghalaya",
    isUT: false,
    districts: [
      {
        name: "East Khasi Hills",
        cities: [
          { name: "Shillong", wards: ["Ward 1 (Police Bazar)", "Ward 2 (Laitumkhrah)"] }
        ]
      }
    ]
  },
  {
    name: "Mizoram",
    isUT: false,
    districts: [
      {
        name: "Aizawl",
        cities: [
          { name: "Aizawl Town", wards: ["Ward A (Chanmari)", "Ward B (Zarkawt)"] }
        ]
      }
    ]
  },
  {
    name: "Nagaland",
    isUT: false,
    districts: [
      {
        name: "Dimapur",
        cities: [
          { name: "Dimapur Municipal", wards: ["Ward 1 (Duncan Basti)", "Ward 2 (Purana Bazar)"] }
        ]
      }
    ]
  },
  {
    name: "Odisha",
    isUT: false,
    districts: [
      {
        name: "Khordha",
        cities: [
          { name: "Bhubaneswar", wards: ["Ward 30 (Saheed Nagar)", "Ward 31 (Patia)", "Ward 32 (Jayadev Vihar)"] }
        ]
      },
      {
        name: "Cuttack",
        cities: [
          { name: "Cuttack City", wards: ["Ward 1 (Link Road)", "Ward 2 (Chandi Mandir)"] }
        ]
      }
    ]
  },
  {
    name: "Punjab",
    isUT: false,
    districts: [
      {
        name: "Amritsar",
        cities: [
          { name: "Amritsar City", wards: ["Ward 5 (Golden Temple Zone)", "Ward 6 (Ranjit Avenue)"] }
        ]
      },
      {
        name: "Ludhiana",
        cities: [
          { name: "Ludhiana Town", wards: ["Ward A (Model Town)", "Ward B (Saraba Nagar)"] }
        ]
      }
    ]
  },
  {
    name: "Rajasthan",
    isUT: false,
    districts: [
      {
        name: "Jaipur",
        cities: [
          { name: "Jaipur City", wards: ["Ward 10 (C-Scheme)", "Ward 11 (Malviya Nagar)", "Ward 12 (Vaishali Nagar)"] }
        ]
      },
      {
        name: "Jodhpur",
        cities: [
          { name: "Jodhpur Town", wards: ["Ward 1 (Sardarpura)", "Ward 2 (Shastri Nagar)"] }
        ]
      }
    ]
  },
  {
    name: "Sikkim",
    isUT: false,
    districts: [
      {
        name: "East Sikkim",
        cities: [
          { name: "Gangtok", wards: ["Ward A (M.G. Marg)", "Ward B (Deorali)"] }
        ]
      }
    ]
  },
  {
    name: "Tamil Nadu",
    isUT: false,
    districts: [
      {
        name: "Chennai",
        cities: [
          { name: "Chennai Hub", wards: ["Ward 5 (Mylapore)", "Ward 8 (Nungambakkam)", "Ward 12 (Adyar)", "Ward 15 (T-Nagar)"] }
        ]
      },
      {
        name: "Coimbatore",
        cities: [
          { name: "Coimbatore Town", wards: ["Ward 12 (RS Puram)", "Ward 13 (Gandhipuram)"] }
        ]
      },
      {
        name: "Madurai",
        cities: [
          { name: "Madurai City", wards: ["Ward A (KK Nagar)", "Ward B (Anna Nagar)"] }
        ]
      }
    ]
  },
  {
    name: "Telangana",
    isUT: false,
    districts: [
      {
        name: "Hyderabad",
        cities: [
          { name: "Hyderabad Metro", wards: ["Ward A (Banjara Hills)", "Ward B (Gachibowli)", "Ward C (Jubilee Hills)", "Ward D (Madhapur)"] }
        ]
      },
      {
        name: "Warangal",
        cities: [
          { name: "Warangal Town", wards: ["Ward 1 (Hanamkonda)", "Ward 2 (Kazipet)"] }
        ]
      }
    ]
  },
  {
    name: "Tripura",
    isUT: false,
    districts: [
      {
        name: "West Tripura",
        cities: [
          { name: "Agartala", wards: ["Ward 1 (Dhaleswar)", "Ward 2 (Ramnagar)"] }
        ]
      }
    ]
  },
  {
    name: "Uttar Pradesh",
    isUT: false,
    districts: [
      {
        name: "Lucknow",
        cities: [
          { name: "Lucknow City", wards: ["Ward A (Hazratganj)", "Ward B (Gomti Nagar)", "Ward C (Aliganj)"] }
        ]
      },
      {
        name: "Gautam Buddha Nagar",
        cities: [
          { name: "Noida Hub", wards: ["Ward 1 (Sector 15)", "Ward 2 (Sector 62)", "Ward 3 (Sector 137)"] }
        ]
      },
      {
        name: "Varanasi",
        cities: [
          { name: "Varanasi Heritage", wards: ["Ward 4 (Assi Ghat)", "Ward 5 (Godowlia)"] }
        ]
      }
    ]
  },
  {
    name: "Uttarakhand",
    isUT: false,
    districts: [
      {
        name: "Dehradun",
        cities: [
          { name: "Dehradun City", wards: ["Ward 1 (Rajpur Road)", "Ward 2 (Patel Nagar)"] }
        ]
      }
    ]
  },
  {
    name: "West Bengal",
    isUT: false,
    districts: [
      {
        name: "Kolkata",
        cities: [
          { name: "Kolkata City", wards: ["Ward 5 (Salt Lake)", "Ward 8 (Alipore)", "Ward 12 (Park Street)"] }
        ]
      },
      {
        name: "Darjeeling",
        cities: [
          { name: "Darjeeling Town", wards: ["Ward A (Mall Road)", "Ward B (Kurseong)"] }
        ]
      }
    ]
  },
  // UNION TERRITORIES (8)
  {
    name: "Andaman and Nicobar Islands",
    isUT: true,
    districts: [
      {
        name: "South Andaman",
        cities: [
          { name: "Port Blair", wards: ["Ward A (Aberdeen)", "Ward B (Phoenix Bay)"] }
        ]
      }
    ]
  },
  {
    name: "Chandigarh",
    isUT: true,
    districts: [
      {
        name: "Chandigarh District",
        cities: [
          { name: "Chandigarh City", wards: ["Ward 1 (Sector 17)", "Ward 2 (Sector 35)", "Ward 3 (Sector 22)"] }
        ]
      }
    ]
  },
  {
    name: "Dadra and Nagar Haveli and Daman and Diu",
    isUT: true,
    districts: [
      {
        name: "Daman",
        cities: [
          { name: "Daman Town", wards: ["Ward 1 (Moti Daman)", "Ward 2 (Nani Daman)"] }
        ]
      }
    ]
  },
  {
    name: "Delhi",
    isUT: true,
    districts: [
      {
        name: "New Delhi",
        cities: [
          { name: "New Delhi Municipality", wards: ["Ward A (Connaught Place)", "Ward B (Chanakyapuri)", "Ward C (Lodhi Colony)"] }
        ]
      },
      {
        name: "South Delhi",
        cities: [
          { name: "South Delhi Area", wards: ["Ward 1 (Saket)", "Ward 2 (Hauz Khas)", "Ward 3 (Vasant Kunj)"] }
        ]
      }
    ]
  },
  {
    name: "Jammu and Kashmir",
    isUT: true,
    districts: [
      {
        name: "Srinagar",
        cities: [
          { name: "Srinagar City", wards: ["Ward 1 (Lal Chowk)", "Ward 2 (Dal Lake Area)", "Ward 3 (Rajbagh)"] }
        ]
      },
      {
        name: "Jammu",
        cities: [
          { name: "Jammu Town", wards: ["Ward A (Gandhi Nagar)", "Ward B (Trikuta Nagar)"] }
        ]
      }
    ]
  },
  {
    name: "Ladakh",
    isUT: true,
    districts: [
      {
        name: "Leh",
        cities: [
          { name: "Leh Town", wards: ["Ward 1 (Main Bazar)", "Ward 2 (Chanspa)"] }
        ]
      }
    ]
  },
  {
    name: "Lakshadweep",
    isUT: true,
    districts: [
      {
        name: "Lakshadweep District",
        cities: [
          { name: "Kavaratti", wards: ["Ward 1 (Main Beach Area)", "Ward 2 (Administrative Block)"] }
        ]
      }
    ]
  },
  {
    name: "Puducherry",
    isUT: true,
    districts: [
      {
        name: "Puducherry District",
        cities: [
          { name: "Puducherry Town", wards: ["Ward 1 (White Town)", "Ward 2 (Heritage Quarter)", "Ward 3 (Boulevard)"] }
        ]
      }
    ]
  }
];

export const getStatesAndUTsList = (): string[] => {
  return INDIA_HIERARCHY.map(s => s.name);
};

export const getDistrictsForState = (stateName: string): string[] => {
  const state = INDIA_HIERARCHY.find(s => s.name === stateName);
  return state ? state.districts.map(d => d.name) : [];
};

export const getCitiesForDistrict = (stateName: string, districtName: string): string[] => {
  const state = INDIA_HIERARCHY.find(s => s.name === stateName);
  if (!state) return [];
  const district = state.districts.find(d => d.name === districtName);
  return district ? district.cities.map(c => c.name) : [];
};

export const getWardsForCity = (stateName: string, districtName: string, cityName: string): string[] => {
  const state = INDIA_HIERARCHY.find(s => s.name === stateName);
  if (!state) return [];
  const district = state.districts.find(d => d.name === districtName);
  if (!district) return [];
  const city = district.cities.find(c => c.name === cityName);
  return city ? city.wards : [];
};
