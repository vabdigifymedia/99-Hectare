import {
  User,
  Agent,
  AgentVerificationStatus,
  AdminProfile,
  AdminActionLog,
  Property,
  Inquiry,
  Visit,
  Review,
  Report,
  SubscriptionPlan,
  UserSubscription,
  Payment,
  SavedSearch,
  Favorite,
  AppNotification,
  Country,
  StateLocation,
  CityLocation,
  LocalityLocation,
  SubLocalityLocation,
  Amenity,
  Builder,
  Project
} from '../types/models';

// ============================================================================
// INITIAL SEED DATA FOR 99 HECTARES PLATFORM
// ============================================================================

export const INITIAL_COUNTRIES: Country[] = [
  { id: 1, name: 'India', iso_code: 'IN', phone_code: '+91' },
];

export const INITIAL_STATES: StateLocation[] = [
  { id: 1, country_id: 1, name: 'Haryana', state_code: 'HR' },
  { id: 2, country_id: 1, name: 'Maharashtra', state_code: 'MH' },
  { id: 3, country_id: 1, name: 'Karnataka', state_code: 'KA' },
  { id: 4, country_id: 1, name: 'Uttar Pradesh', state_code: 'UP' },
  { id: 5, country_id: 1, name: 'Delhi NCR', state_code: 'DL' },
];

export const INITIAL_CITIES: CityLocation[] = [
  { id: 1, state_id: 1, name: 'Gurugram', latitude: 28.4595, longitude: 77.0266 },
  { id: 2, state_id: 2, name: 'Mumbai', latitude: 19.0760, longitude: 72.8777 },
  { id: 3, state_id: 3, name: 'Bengaluru', latitude: 12.9716, longitude: 77.5946 },
  { id: 4, state_id: 4, name: 'Noida', latitude: 28.5355, longitude: 77.3910 },
  { id: 5, state_id: 5, name: 'South Delhi', latitude: 28.5244, longitude: 77.2066 },
];

export const INITIAL_LOCALITIES: LocalityLocation[] = [
  // Gurugram
  { id: 1, city_id: 1, name: 'Golf Course Road (Sector 42/54)', pincode: '122002', latitude: 28.455, longitude: 77.105 },
  { id: 2, city_id: 1, name: 'DLF Phase 5', pincode: '122009', latitude: 28.462, longitude: 77.098 },
  { id: 3, city_id: 1, name: 'Sector 57 (Sushant Lok 2)', pincode: '122003', latitude: 28.428, longitude: 77.075 },
  { id: 4, city_id: 1, name: 'Golf Course Extension (Sector 65)', pincode: '122101', latitude: 28.405, longitude: 77.065 },
  
  // Mumbai
  { id: 5, city_id: 2, name: 'Bandra Kurla Complex (BKC)', pincode: '400051', latitude: 19.066, longitude: 72.868 },
  { id: 6, city_id: 2, name: 'Worli Sea Face', pincode: '400018', latitude: 19.016, longitude: 72.818 },
  { id: 7, city_id: 2, name: 'Altamount Road (Cumballa Hill)', pincode: '400026', latitude: 18.968, longitude: 72.808 },
  
  // Bengaluru
  { id: 8, city_id: 3, name: 'Indiranagar 100 Feet Road', pincode: '560038', latitude: 12.978, longitude: 77.640 },
  { id: 9, city_id: 3, name: 'Whitefield (Channasandra)', pincode: '560066', latitude: 12.969, longitude: 77.749 },
  { id: 10, city_id: 3, name: 'Koramangala 3rd Block', pincode: '560034', latitude: 12.927, longitude: 77.627 },

  // Noida
  { id: 11, city_id: 4, name: 'Sector 150 (Expressway Sports City)', pincode: '201310', latitude: 28.441, longitude: 77.478 },
  { id: 12, city_id: 4, name: 'Sector 128 (Jaypee Greens Wish Town)', pincode: '201304', latitude: 28.515, longitude: 77.368 },
];

export const INITIAL_SUB_LOCALITIES: SubLocalityLocation[] = [
  { id: 1, locality_id: 1, name: 'Club Drive / Phase V Boundary', pincode: '122002' },
  { id: 2, locality_id: 2, name: 'The Camellias Enclave', pincode: '122009' },
  { id: 3, locality_id: 3, name: 'Block G, Sector 57', pincode: '122003' },
  { id: 4, locality_id: 3, name: 'Pocket H, Rail Vihar', pincode: '122003' },
  { id: 5, locality_id: 5, name: 'G-Block Commercial District', pincode: '400051' },
  { id: 6, locality_id: 6, name: 'Dr. Annie Besant Marg Reach', pincode: '400018' },
  { id: 7, locality_id: 9, name: 'EPIP Zone Outer Perimeter', pincode: '560066' },
  { id: 8, locality_id: 11, name: 'Shaheed Bhagat Singh Park Enclave', pincode: '201310' },
];

export const INITIAL_AMENITIES: Amenity[] = [
  { id: 1, name: 'Olympic-length Swimming Pool', category: 'Sports', icon: 'Waves', is_active: true },
  { id: 2, name: '24/7 Multi-tier Security & CCTV', category: 'Safety & Security', icon: 'ShieldCheck', is_active: true },
  { id: 3, name: 'State-of-the-art Gymnasium', category: 'Sports', icon: 'Dumbbell', is_active: true },
  { id: 4, name: '100% DG Power Backup', category: 'Convenience', icon: 'Zap', is_active: true },
  { id: 5, name: 'EV Charging Stations', category: 'Eco-friendly', icon: 'BatteryCharging', is_active: true },
  { id: 6, name: 'Rainwater Harvesting & Solar Lighting', category: 'Eco-friendly', icon: 'Sun', is_active: true },
  { id: 7, name: 'Smart Clubhouse & Banquet Hall', category: 'Convenience', icon: 'Coffee', is_active: true },
  { id: 8, name: 'Tennis & Squash Courts', category: 'Sports', icon: 'Trophy', is_active: true },
  { id: 9, name: 'Piped Natural Gas (PNG)', category: 'Convenience', icon: 'Flame', is_active: true },
  { id: 10, name: 'High-speed Passenger Elevators', category: 'Convenience', icon: 'ArrowUpCircle', is_active: true },
  { id: 11, name: 'Biometric Access Control', category: 'Safety & Security', icon: 'Lock', is_active: true },
  { id: 12, name: 'Landscaped Zen Garden & Jogging Track', category: 'Eco-friendly', icon: 'Trees', is_active: true },
];

export const INITIAL_USERS: User[] = [
  {
    id: 1,
    full_name: 'Aditya Mehta',
    email: 'aditya.mehta@example.com',
    phone: '+91 98101 23456',
    role: 'buyer',
    is_active: true,
    is_verified: true,
    created_at: '2024-01-15T10:00:00Z',
    updated_at: '2024-03-10T14:30:00Z',
  },
  {
    id: 2,
    full_name: 'Pooja Singhania',
    email: 'pooja.s@singhaniagroup.in',
    phone: '+91 98200 87654',
    role: 'seller',
    is_active: true,
    is_verified: true,
    created_at: '2024-02-01T09:15:00Z',
    updated_at: '2024-03-12T11:20:00Z',
  },
  {
    id: 3,
    full_name: 'Vikram Sharma',
    email: 'vikram.sharma@horizonrealty.in',
    phone: '+91 98765 43210',
    role: 'agent',
    is_active: true,
    is_verified: true,
    created_at: '2023-11-20T08:00:00Z',
    updated_at: '2024-03-14T16:45:00Z',
  },
  {
    id: 4,
    full_name: 'Rajesh K. Verma',
    email: 'rajesh@dlfhomes.in',
    phone: '+91 99112 33445',
    role: 'agent',
    is_active: true,
    is_verified: false, // PENDING VERIFICATION
    created_at: '2024-03-05T12:00:00Z',
    updated_at: '2024-03-05T12:00:00Z',
  },
  {
    id: 5,
    full_name: 'Platform Administrator',
    email: 'admin@99hectares.com',
    phone: '+91 99999 00000',
    role: 'admin',
    is_active: true,
    is_verified: true,
    created_at: '2023-01-01T00:00:00Z',
    updated_at: '2024-03-15T18:00:00Z',
  },
];

export const INITIAL_AGENTS: Agent[] = [
  {
    id: 1,
    user_id: 3,
    agency_name: 'Horizon Luxury Realty Partners',
    description: 'Premier advisory firm specializing in ultra-luxury Golf Course Road condominiums, BKC corporate spaces, and bespoke South Mumbai penthouses with over 14 years of advisory excellence.',
    license_number: 'MAHA-BROKER-2018-8841',
    experience_years: 14,
    profile_image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80',
    verification_status: 'VERIFIED',
    verification_document: 'https://example.com/docs/rera_vikram_cert.pdf',
    rera_registration_number: 'HRERA-PKL-GGM-1422-2021',
    phone: '+91 98765 43210',
    email: 'vikram.sharma@horizonrealty.in',
    website: 'https://horizonrealty.in',
    is_featured: true,
    is_active: true,
    active_listings_count: 18,
    total_leads_count: 47,
    rating: 4.9,
    reviews_count: 28,
  },
  {
    id: 2,
    user_id: 4,
    agency_name: 'NCR Premier Advisors',
    description: 'Expert residential consultancy focused on Golf Course Extension, Dwarka Expressway new launches, and Sector 150 sports township units.',
    license_number: 'HR-REG-BROKER-9912',
    experience_years: 7,
    profile_image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
    verification_status: 'PENDING',
    verification_document: 'https://example.com/docs/rera_rajesh_sub.pdf',
    rera_registration_number: 'HRERA-GGM-AG-2023-5591',
    phone: '+91 99112 33445',
    email: 'rajesh@dlfhomes.in',
    website: 'https://ncrpremier.com',
    is_featured: false,
    is_active: true,
    active_listings_count: 5,
    total_leads_count: 12,
    rating: 4.6,
    reviews_count: 9,
  },
];

export const INITIAL_SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 1,
    name: 'Silver Agent',
    description: 'Ideal for independent brokers starting their digital mandate portfolio with verified badges and basic lead allotments.',
    price: 4999,
    duration_days: 30,
    max_listings: 15,
    max_inquiries: 30,
    max_saved_searches: 25,
    featured_listing_allowed: false,
    priority_support: false,
    is_active: true,
  },
  {
    id: 2,
    name: 'Gold Broker',
    description: 'Most popular plan for active real estate firms and agency teams needing premium placement, instant unlocked leads, and top search ranking.',
    price: 12999,
    duration_days: 30,
    max_listings: 50,
    max_inquiries: 120,
    max_saved_searches: 100,
    featured_listing_allowed: true,
    priority_support: true,
    is_active: true,
  },
  {
    id: 3,
    name: 'Builder Pro Enterprise',
    description: 'Bespoke corporate tier for major real estate developers, township marketing syndicates, and large multi-city agencies.',
    price: 34999,
    duration_days: 90,
    max_listings: 200,
    max_inquiries: 500,
    max_saved_searches: 500,
    featured_listing_allowed: true,
    priority_support: true,
    is_active: true,
  },
];

export const INITIAL_USER_SUBSCRIPTIONS: UserSubscription[] = [
  {
    id: 1,
    user_id: 3, // Vikram Sharma
    plan_id: 2,
    plan_name: 'Gold Broker',
    start_date: '2024-03-01T00:00:00Z',
    end_date: '2024-03-31T23:59:59Z',
    status: 'ACTIVE',
    auto_renew: true,
    remaining_inquiries: 84,
    remaining_listings: 32,
  },
];

export const INITIAL_PROPERTIES: Property[] = [
  {
    id: 1,
    slug: 'the-camellias-golf-course-road-gurgaon',
    title: 'The Camellias Grand Sky Suite',
    description: 'Iconic ultra-luxury 4 BHK residence overlooking the Aravalli greens and championship golf course. Features private elevator lobby, bespoke European finishes, wrap-around sunset deck, and world-class club privileges.',
    property_type: 'apartment',
    listing_type: 'sell',
    status: 'APPROVED',
    is_verified: true,
    is_featured: true,
    is_premium: true,
    is_active: true,
    price: 385000000, // ₹38.5 Cr
    price_per_sqft: 52000,
    maintenance_charge: 65000,
    booking_amount: 10000000,
    is_price_negotiable: false,
    carpet_area: 5850,
    built_up_area: 6700,
    super_built_up_area: 7400,
    area_unit: 'SQFT',
    bedrooms: 4,
    bathrooms: 5,
    balconies: 3,
    floor_number: 28,
    total_floors: 35,
    furnishing_status: 'fully-furnished',
    facing: 'North-East',
    parking_spaces: 4,
    property_age: 1,
    year_built: 2023,
    construction_status: 'ready_to_move',
    possession_date: '2023-06-01',
    country_id: 1,
    state_id: 1,
    city_id: 1,
    locality_id: 2,
    sub_locality_id: 2,
    city_name: 'Gurugram',
    locality_name: 'DLF Phase 5',
    sub_locality_name: 'The Camellias Enclave',
    address: 'Golf Course Road, DLF Phase 5, Sector 42',
    landmark: 'Adjacent to DLF Golf & Country Club',
    pincode: '122009',
    latitude: 28.462,
    longitude: 77.098,
    owner_id: 2, // Pooja Singhania
    agent_id: 1, // Vikram Sharma
    agent_name: 'Vikram Sharma',
    agent_phone: '+91 98765 43210',
    builder_name: 'DLF Limited',
    rera_number: 'HRERA-PKL-GGM-1422-2021',
    ownership_type: 'Freehold',
    amenity_ids: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    residential_details: {
      servant_room: true,
      study_room: true,
      pooja_room: true,
      store_room: true,
      other_room: 'Private Home Cinema',
      electricity_available: true,
      water_supply: 'Both',
      gas_pipeline: true,
    },
    cover_image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
    gallery_images: [
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1200&q=80',
    ],
    created_at: '2024-02-15T11:00:00Z',
    updated_at: '2024-03-10T15:20:00Z',
  },
  {
    id: 2,
    slug: 'godrej-aristocrat-sector-49-gurgaon',
    title: 'Godrej Aristocrat Luxury Haven',
    description: 'Contemporary 3 BHK + Lounge residence designed with forest-themed landscaped greens, zero vehicle movement on ground level, and smart temperature regulation.',
    property_type: 'apartment',
    listing_type: 'sell',
    status: 'APPROVED',
    is_verified: true,
    is_featured: true,
    is_premium: false,
    is_active: true,
    price: 38500000, // ₹3.85 Cr
    price_per_sqft: 18500,
    maintenance_charge: 8500,
    booking_amount: 1500000,
    is_price_negotiable: true,
    carpet_area: 1680,
    built_up_area: 1950,
    super_built_up_area: 2150,
    area_unit: 'SQFT',
    bedrooms: 3,
    bathrooms: 3,
    balconies: 2,
    floor_number: 14,
    total_floors: 24,
    furnishing_status: 'semi-furnished',
    facing: 'East',
    parking_spaces: 2,
    property_age: 0,
    year_built: 2026,
    construction_status: 'under_construction',
    possession_date: '2026-12-31',
    country_id: 1,
    state_id: 1,
    city_id: 1,
    locality_id: 4,
    city_name: 'Gurugram',
    locality_name: 'Golf Course Extension (Sector 65)',
    address: 'Golf Course Extension Road, Sector 49',
    landmark: 'Near Spaze i-Tech Park',
    pincode: '122018',
    agent_id: 1,
    agent_name: 'Vikram Sharma',
    agent_phone: '+91 98765 43210',
    builder_name: 'Godrej Properties',
    rera_number: 'HRERA-GGM-768-2023',
    ownership_type: 'Freehold',
    amenity_ids: [1, 2, 3, 4, 5, 7, 9, 10, 12],
    residential_details: {
      servant_room: false,
      study_room: true,
      pooja_room: true,
      store_room: false,
      electricity_available: true,
      water_supply: 'Corporation',
      gas_pipeline: true,
    },
    cover_image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80',
    gallery_images: [
      'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=80',
    ],
    created_at: '2024-02-20T14:30:00Z',
    updated_at: '2024-03-08T10:15:00Z',
  },
  {
    id: 3,
    slug: 'signature-bkc-corporate-office-suite',
    title: 'Signature BKC Corporate Office Floor',
    description: 'Grade-A LEED Platinum certified corporate office suite in Bandra Kurla Complex. Fully fitted with 40 workstations, 4 executive cabins, board room, pantry, and 100% DG backup.',
    property_type: 'commercial',
    listing_type: 'lease',
    status: 'APPROVED',
    is_verified: true,
    is_featured: true,
    is_premium: true,
    is_active: true,
    price: 750000, // ₹7.5 Lakh / month
    price_per_sqft: 250,
    maintenance_charge: 45000,
    security_deposit: 4500000,
    booking_amount: 750000,
    is_price_negotiable: true,
    carpet_area: 2750,
    built_up_area: 3000,
    super_built_up_area: 3450,
    area_unit: 'SQFT',
    floor_number: 8,
    total_floors: 16,
    furnishing_status: 'fully-furnished',
    facing: 'North',
    parking_spaces: 5,
    property_age: 3,
    year_built: 2021,
    construction_status: 'ready_to_move',
    possession_date: '2024-04-01',
    country_id: 1,
    state_id: 2,
    city_id: 2,
    locality_id: 5,
    sub_locality_id: 5,
    city_name: 'Mumbai',
    locality_name: 'Bandra Kurla Complex (BKC)',
    address: 'G-Block, Bandra Kurla Complex, Bandra East',
    landmark: 'Opposite Jio World Centre',
    pincode: '400051',
    agent_id: 1,
    agent_name: 'Vikram Sharma',
    agent_phone: '+91 98765 43210',
    rera_number: 'P51800002140',
    ownership_type: 'Leasehold',
    amenity_ids: [2, 4, 5, 10, 11],
    commercial_details: {
      commercial_sub_type: 'Office',
      washrooms: 4,
      conference_rooms: 2,
      cabins: 4,
      pantry: true,
      reception_area: true,
      power_backup: true,
    },
    cover_image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80',
    gallery_images: [
      'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1200&q=80',
    ],
    created_at: '2024-01-10T09:00:00Z',
    updated_at: '2024-03-12T11:00:00Z',
  },
  {
    id: 4,
    slug: 'prime-expressway-villa-plot-sector-150',
    title: 'Corner Villa Plot in Gated Sports City',
    description: 'Exceptional 300 Sq. Yd. north-east facing residential plot with double road frontage, adjacent to lush 40-acre regional park and upcoming metro corridor.',
    property_type: 'plot',
    listing_type: 'sell',
    status: 'PENDING_VERIFICATION', // PENDING ADMIN MODERATION
    is_verified: false,
    is_featured: false,
    is_premium: false,
    is_active: true,
    price: 32500000, // ₹3.25 Cr
    price_per_sqft: 12037,
    booking_amount: 2000000,
    is_price_negotiable: true,
    plot_area: 2700,
    area_unit: 'SQFT',
    facing: 'North-East',
    construction_status: 'ready_to_move',
    country_id: 1,
    state_id: 4,
    city_id: 4,
    locality_id: 11,
    city_name: 'Noida',
    locality_name: 'Sector 150 (Expressway Sports City)',
    address: 'Pocket A, Sector 150, Noida-Greater Noida Expressway',
    pincode: '201310',
    owner_id: 2, // Pooja Singhania
    ownership_type: 'Freehold',
    amenity_ids: [2, 6, 12],
    plot_details: {
      plot_length: 60,
      plot_width: 45,
      road_width: 18,
      boundary_wall: true,
      corner_plot: true,
      gated_community: true,
    },
    cover_image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80',
    gallery_images: [
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80',
    ],
    created_at: '2024-03-14T08:30:00Z',
    updated_at: '2024-03-14T08:30:00Z',
  },
  {
    id: 5,
    slug: 'sobha-neopolis-panathur-bengaluru',
    title: 'Sobha Neopolis Mediterranean Luxury Apartment',
    description: 'Bespoke Greek-inspired 3 BHK residence with expansive panoramic balconies, clubhouse with 3 cascading pools, and 85% open landscaped ground coverage.',
    property_type: 'apartment',
    listing_type: 'sell',
    status: 'APPROVED',
    is_verified: true,
    is_featured: false,
    is_premium: false,
    is_active: true,
    price: 24500000, // ₹2.45 Cr
    price_per_sqft: 14000,
    maintenance_charge: 6200,
    booking_amount: 1000000,
    is_price_negotiable: false,
    carpet_area: 1420,
    built_up_area: 1650,
    super_built_up_area: 1750,
    area_unit: 'SQFT',
    bedrooms: 3,
    bathrooms: 3,
    balconies: 2,
    floor_number: 12,
    total_floors: 19,
    furnishing_status: 'unfurnished',
    facing: 'East',
    parking_spaces: 2,
    property_age: 0,
    year_built: 2027,
    construction_status: 'under_construction',
    possession_date: '2027-06-30',
    country_id: 1,
    state_id: 3,
    city_id: 3,
    locality_id: 9,
    city_name: 'Bengaluru',
    locality_name: 'Whitefield (Channasandra)',
    address: 'Panathur Main Road, Marathahalli-ORR Tech Corridor',
    pincode: '560087',
    agent_id: 1,
    agent_name: 'Vikram Sharma',
    agent_phone: '+91 98765 43210',
    builder_name: 'Sobha Developers',
    rera_number: 'PRM/KA/RERA/1251/446/PR/200923/006282',
    ownership_type: 'Freehold',
    amenity_ids: [1, 2, 3, 4, 5, 7, 8, 12],
    residential_details: {
      servant_room: false,
      study_room: false,
      pooja_room: true,
      store_room: true,
      electricity_available: true,
      water_supply: 'Both',
      gas_pipeline: true,
    },
    cover_image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80',
    gallery_images: [
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80',
    ],
    created_at: '2024-03-01T10:00:00Z',
    updated_at: '2024-03-01T10:00:00Z',
  }
];

// ----------------------------------------------------------------------------
// INQUIRIES / LEADS WITH GATEKEEPER WORKFLOW
// CRITICAL: Notice lead 1 has is_admin_approved = true, but lead 2 and 3
// have is_admin_approved = false! This proves the masking behavior!
// ----------------------------------------------------------------------------

export const INITIAL_INQUIRIES: Inquiry[] = [
  {
    id: 101,
    user_id: 1, // Aditya Mehta
    property_id: 1,
    agent_id: 1, // Vikram Sharma
    property_title: 'The Camellias Grand Sky Suite',
    name: 'Aditya Mehta',
    email: 'aditya.mehta@example.com',
    phone: '+91 98101 23456',
    message: 'We are looking for an immediate acquisition of a 4 BHK high-floor unit at The Camellias. Requesting floor plan and bank valuation report.',
    status: 'CONTACTED',
    source: 'website_property_card',
    is_admin_approved: true, // UNLOCKED & APPROVED
    admin_notes: 'Broker payment confirmed via Razorpay TXN-9912. Verified buyer identity.',
    created_at: '2024-03-12T14:20:00Z',
  },
  {
    id: 102,
    user_id: 1,
    property_id: 2,
    agent_id: 1, // Vikram Sharma
    property_title: 'Godrej Aristocrat Luxury Haven',
    name: 'Rohit K. Nambiar',
    email: 'rohit.nambiar@techholdings.com',
    phone: '+91 98450 11223',
    message: 'Interested in the 3 BHK corner facing Golf Course Ext. Can we schedule a site visit for this upcoming Saturday afternoon?',
    status: 'NEW',
    source: 'mobile_app',
    is_admin_approved: false, // LOCKED: PENDING ADMIN APPROVAL!
    admin_notes: null,
    created_at: '2024-03-15T09:40:00Z',
  },
  {
    id: 103,
    user_id: 1,
    property_id: 3,
    agent_id: 1, // Vikram Sharma
    property_title: 'Signature BKC Corporate Office Floor',
    name: 'Sunita Chawla',
    email: 'sunita@chawlacapital.com',
    phone: '+91 98201 55667',
    message: 'Looking to lease 3,000 sq ft fitted office for fintech firm branch office. Need details on DG fuel surcharge and parking allocation.',
    status: 'NEW',
    source: 'website_commercial_lead',
    is_admin_approved: false, // LOCKED: PENDING ADMIN APPROVAL!
    admin_notes: null,
    created_at: '2024-03-15T11:15:00Z',
  },
];

export const INITIAL_VISITS: Visit[] = [
  {
    id: 201,
    user_id: 1,
    user_name: 'Aditya Mehta',
    user_phone: '+91 98101 23456',
    property_id: 1,
    property_title: 'The Camellias Grand Sky Suite',
    property_location: 'DLF Phase 5, Gurugram',
    agent_id: 1,
    agent_name: 'Vikram Sharma',
    requested_date: '2024-03-18T15:00:00Z',
    confirmed_date: '2024-03-18T15:30:00Z',
    status: 'CONFIRMED',
    user_notes: 'Will be accompanied by interior design consultant to inspect ceiling heights.',
    agent_notes: 'DLF concierge pass arranged. Met with security desk.',
    created_at: '2024-03-13T10:00:00Z',
  },
  {
    id: 202,
    user_id: 1,
    user_name: 'Aditya Mehta',
    user_phone: '+91 98101 23456',
    property_id: 2,
    property_title: 'Godrej Aristocrat Luxury Haven',
    property_location: 'Sector 49, Gurugram',
    agent_id: 1,
    agent_name: 'Vikram Sharma',
    requested_date: '2024-03-21T11:00:00Z',
    confirmed_date: null,
    status: 'REQUESTED',
    user_notes: 'Need to inspect sample apartment tower B.',
    created_at: '2024-03-14T16:00:00Z',
  },
];

export const INITIAL_REVIEWS: Review[] = [
  {
    id: 1,
    user_id: 1,
    user_name: 'Aditya Mehta',
    agent_id: 1, // Vikram Sharma
    rating: 5,
    comment: 'Vikram provided impeccable advisory on our DLF Phase 5 acquisition. Seamless documentation verification, completely transparent RERA verification, and punctual site tours.',
    is_verified: true,
    is_published: true,
    created_at: '2024-02-28T14:00:00Z',
  },
  {
    id: 2,
    user_id: 2,
    user_name: 'Pooja Singhania',
    agent_id: 1,
    rating: 5,
    comment: 'Exceptional client handling. Secured a premium corporate tenant for our commercial holding in under three weeks.',
    is_verified: true,
    is_published: true,
    created_at: '2024-03-05T12:00:00Z',
  },
];

export const INITIAL_REPORTS: Report[] = [
  {
    id: 1,
    reporter_id: 1,
    reporter_name: 'Aditya Mehta',
    property_id: 4,
    property_title: 'Prime Villa Plot Sector 150',
    agent_id: 2,
    agent_name: 'NCR Premier Advisors',
    reason: 'WRONG_PRICE',
    description: 'Broker quoted ₹3.25 Cr online but verbally asked for ₹3.65 Cr during call citing sudden market surge.',
    status: 'OPEN',
    admin_notes: null,
    created_at: '2024-03-14T18:00:00Z',
  },
  {
    id: 2,
    reporter_id: 2,
    reporter_name: 'Pooja Singhania',
    property_id: 2,
    reason: 'SOLD_ALREADY',
    description: 'Tower A penthouse was already sold two weeks ago but was shown as active new launch.',
    status: 'RESOLVED',
    admin_notes: 'Verified with Godrej sales director. Unit inventory updated in database. Listing marked SOLD.',
    resolved_by: 5,
    resolved_at: '2024-03-10T16:00:00Z',
    created_at: '2024-03-08T10:00:00Z',
  }
];

export const INITIAL_PAYMENTS: Payment[] = [
  {
    id: 1,
    user_id: 3, // Vikram Sharma
    user_name: 'Vikram Sharma (Horizon Realty)',
    subscription_id: 2,
    amount: 12999,
    currency: 'INR',
    payment_gateway: 'RAZORPAY',
    gateway_payment_id: 'pay_Nz82hKqL90mPq',
    gateway_order_id: 'order_Nx881023',
    status: 'SUCCESS',
    payment_method: 'UPI',
    created_at: '2024-03-01T00:05:00Z',
  },
  {
    id: 2,
    user_id: 4, // Rajesh Verma
    user_name: 'Rajesh K. Verma',
    subscription_id: 1,
    amount: 4999,
    currency: 'INR',
    payment_gateway: 'RAZORPAY',
    gateway_payment_id: 'pay_Kk9281mNs09',
    gateway_order_id: 'order_Ox771092',
    status: 'SUCCESS',
    payment_method: 'NETBANKING',
    created_at: '2024-03-05T12:05:00Z',
  },
  {
    id: 3,
    user_id: 3,
    user_name: 'Vikram Sharma (Horizon Realty)',
    amount: 1500, // Lead fee
    currency: 'INR',
    payment_gateway: 'RAZORPAY',
    gateway_payment_id: 'pay_Lq10928aA',
    gateway_order_id: 'order_Ld99214',
    status: 'SUCCESS',
    payment_method: 'CREDIT_CARD',
    created_at: '2024-03-12T14:25:00Z',
  }
];

export const INITIAL_SAVED_SEARCHES: SavedSearch[] = [
  {
    id: 1,
    user_id: 1,
    name: '3 & 4 BHK Luxury in Gurugram (Golf Course Rd / Ext)',
    city_id: 1,
    locality_id: 2,
    city_name: 'Gurugram',
    locality_name: 'Golf Course Road & DLF Phase 5',
    property_type: 'apartment',
    listing_type: 'sell',
    min_price: 30000000,
    max_price: 450000000,
    min_area: 1800,
    max_area: 8000,
    bedrooms: 4,
    furnishing_status: 'fully-furnished',
    notify_new_listings: true,
    is_active: true,
    matching_count: 14,
    created_at: '2024-02-10T12:00:00Z',
  },
  {
    id: 2,
    user_id: 1,
    name: 'Grade-A Commercial Offices in BKC Mumbai',
    city_id: 2,
    locality_id: 5,
    city_name: 'Mumbai',
    locality_name: 'Bandra Kurla Complex (BKC)',
    property_type: 'commercial',
    listing_type: 'lease',
    min_price: 500000,
    max_price: 2000000,
    min_area: 2000,
    max_area: 10000,
    notify_new_listings: false,
    is_active: true,
    matching_count: 6,
    created_at: '2024-03-01T15:30:00Z',
  },
];

export const INITIAL_FAVORITES: Favorite[] = [
  { id: 1, user_id: 1, property_id: 1, created_at: '2024-02-16T10:00:00Z' },
  { id: 2, user_id: 1, property_id: 2, created_at: '2024-02-22T14:00:00Z' },
  { id: 3, user_id: 1, property_id: 5, created_at: '2024-03-02T09:00:00Z' },
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 1,
    user_id: 1,
    title: 'Site Visit Confirmed',
    message: 'Agent Vikram Sharma has confirmed your visit to The Camellias for Monday at 3:30 PM.',
    notification_type: 'VISIT',
    is_read: false,
    action_url: '/dashboard/visits',
    created_at: '2024-03-13T10:05:00Z',
  },
  {
    id: 2,
    user_id: 1,
    title: 'New Matching Property in Gurugram',
    message: 'A new 4 BHK luxury apartment matching your saved search has been listed on Golf Course Road.',
    notification_type: 'PROPERTY',
    is_read: true,
    action_url: '/property/the-camellias-golf-course-road-gurgaon',
    created_at: '2024-03-11T12:00:00Z',
  },
  {
    id: 3,
    user_id: 3, // Vikram Sharma
    title: 'New Lead Inquired',
    message: 'A new buyer submitted an inquiry on Godrej Aristocrat. Contact details will unlock upon Admin review.',
    notification_type: 'INQUIRY',
    is_read: false,
    action_url: '/agent/leads',
    created_at: '2024-03-15T09:42:00Z',
  },
  {
    id: 4,
    user_id: 5, // Admin
    title: 'New Property Awaiting Approval',
    message: 'Corner Villa Plot in Sector 150 Noida submitted by seller Pooja Singhania requires compliance review.',
    notification_type: 'PROPERTY',
    is_read: false,
    action_url: '/admin/properties',
    created_at: '2024-03-14T08:31:00Z',
  }
];

export const INITIAL_ACTION_LOGS: AdminActionLog[] = [
  {
    id: 1,
    admin_id: 5,
    admin_name: 'Platform Administrator',
    action: 'VERIFY_AGENT',
    entity_type: 'agent',
    entity_id: 1,
    description: 'Verified Vikram Sharma following HRERA broker certificate verification.',
    ip_address: '14.139.58.12',
    created_at: '2024-01-10T11:00:00Z',
  },
  {
    id: 2,
    admin_id: 5,
    admin_name: 'Platform Administrator',
    action: 'APPROVE_PROPERTY',
    entity_type: 'property',
    entity_id: 1,
    description: 'Approved The Camellias listing. RERA license and ownership title verified.',
    ip_address: '14.139.58.12',
    created_at: '2024-02-15T11:30:00Z',
  },
  {
    id: 3,
    admin_id: 5,
    admin_name: 'Platform Administrator',
    action: 'APPROVE_INQUIRY',
    entity_type: 'inquiry',
    entity_id: 101,
    description: 'Unlocked buyer contact details for Agent Vikram Sharma following manual fee confirmation.',
    ip_address: '14.139.58.12',
    created_at: '2024-03-12T14:30:00Z',
  },
  {
    id: 4,
    admin_id: 5,
    admin_name: 'Platform Administrator',
    action: 'RESOLVE_REPORT',
    entity_type: 'report',
    entity_id: 2,
    description: 'Resolved complaint regarding penthouse availability. Unit marked as SOLD.',
    ip_address: '14.139.58.12',
    created_at: '2024-03-10T16:00:00Z',
  }
];

// ============================================================================
// REACTIVE CENTRAL PLATFORM STORE (PERSISTED TO LOCAL STORAGE)
// ============================================================================

export interface PlatformState {
  users: User[];
  agents: Agent[];
  properties: Property[];
  inquiries: Inquiry[];
  visits: Visit[];
  siteVisits?: Visit[];
  reviews: Review[];
  reports: Report[];
  plans: SubscriptionPlan[];
  subscriptionPlans?: SubscriptionPlan[];
  userSubscriptions: UserSubscription[];
  payments: Payment[];
  savedSearches: SavedSearch[];
  favorites: Favorite[];
  notifications: AppNotification[];
  actionLogs: AdminActionLog[];
  amenities: Amenity[];
  countries: Country[];
  states: StateLocation[];
  cities: CityLocation[];
  localities: LocalityLocation[];
  subLocalities: SubLocalityLocation[];
  currentUser: User | null;
  currentAgent?: Agent;
}

class PlatformStoreManager {
  private state: PlatformState;
  private listeners: Set<() => void> = new Set();
  private readonly STORAGE_KEY = '99h_platform_store_v1';

  constructor() {
    this.state = this.loadFromStorage();
  }

  private loadFromStorage(): PlatformState {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        parsed.siteVisits = parsed.visits;
        parsed.subscriptionPlans = parsed.plans;
        parsed.currentAgent = parsed.agents && parsed.agents.length > 0 ? parsed.agents[0] : INITIAL_AGENTS[0];
        return parsed;
      }
    } catch (e) {
      console.error('Error loading platform store from storage', e);
    }

    // Default seed
    const initial: PlatformState = {
      users: INITIAL_USERS,
      agents: INITIAL_AGENTS,
      properties: INITIAL_PROPERTIES,
      inquiries: INITIAL_INQUIRIES,
      visits: INITIAL_VISITS,
      siteVisits: INITIAL_VISITS,
      reviews: INITIAL_REVIEWS,
      reports: INITIAL_REPORTS,
      plans: INITIAL_SUBSCRIPTION_PLANS,
      subscriptionPlans: INITIAL_SUBSCRIPTION_PLANS,
      userSubscriptions: INITIAL_USER_SUBSCRIPTIONS,
      payments: INITIAL_PAYMENTS,
      savedSearches: INITIAL_SAVED_SEARCHES,
      favorites: INITIAL_FAVORITES,
      notifications: INITIAL_NOTIFICATIONS,
      actionLogs: INITIAL_ACTION_LOGS,
      amenities: INITIAL_AMENITIES,
      countries: INITIAL_COUNTRIES,
      states: INITIAL_STATES,
      cities: INITIAL_CITIES,
      localities: INITIAL_LOCALITIES,
      subLocalities: INITIAL_SUB_LOCALITIES,
      currentUser: INITIAL_USERS[0], // Default logged in as Aditya Mehta (buyer)
      currentAgent: INITIAL_AGENTS[0],
    };
    return initial;
  }

  private saveToStorage() {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.state));
    } catch (e) {
      console.error('Error saving platform store to storage', e);
    }
  }

  private notify() {
    this.state.siteVisits = this.state.visits;
    this.state.subscriptionPlans = this.state.plans;
    if (this.state.agents.length > 0) {
      this.state.currentAgent = this.state.agents[0];
    }
    this.saveToStorage();
    this.listeners.forEach((listener) => listener());
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getState(): PlatformState {
    this.state.siteVisits = this.state.visits;
    this.state.subscriptionPlans = this.state.plans;
    if (this.state.agents.length > 0) {
      this.state.currentAgent = this.state.agents[0];
    }
    return this.state;
  }

  // --- Auth & User Actions ---
  public setCurrentUser(user: User | null) {
    this.state.currentUser = user;
    this.notify();
  }

  public logout() {
    this.state.currentUser = null;
    this.state.currentAgent = null;
    this.notify();
  }

  public updateCurrentUser(updates: Partial<User>) {
    if (this.state.currentUser) {
      this.state.currentUser = { ...this.state.currentUser, ...updates, updated_at: new Date().toISOString() };
      this.state.users = this.state.users.map((u) =>
        u.id === this.state.currentUser?.id ? this.state.currentUser! : u
      );
      this.notify();
    }
  }

  public updateCurrentAgent(updates: Partial<Agent>) {
    if (this.state.agents.length > 0) {
      this.state.agents[0] = { ...this.state.agents[0], ...updates };
      this.state.currentAgent = this.state.agents[0];
      this.notify();
    }
  }

  public updatePropertyStatus(propertyId: number, status: any) {
    this.state.properties = this.state.properties.map((p) =>
      p.id === propertyId ? { ...p, status, updated_at: new Date().toISOString() } : p
    );
    this.notify();
  }

  public updateSiteVisitStatus(visitId: number, status: any, reasonOrNotes?: string, agentNotes?: string) {
    this.state.visits = this.state.visits.map((v) => {
      if (v.id !== visitId) return v;
      const updated = { ...v, status };
      if (status === 'CANCELLED') {
        updated.cancellation_reason = reasonOrNotes || v.cancellation_reason;
      }
      if (agentNotes) {
        updated.agent_notes = agentNotes;
      } else if (reasonOrNotes && status !== 'CANCELLED') {
        updated.agent_notes = reasonOrNotes;
      }
      return updated;
    });
    this.state.siteVisits = this.state.visits;
    this.notify();
  }

  public rescheduleSiteVisit(visitId: number, newDate: string, timeSlot?: string) {
    this.state.visits = this.state.visits.map((v) =>
      v.id === visitId
        ? {
            ...v,
            requested_date: newDate,
            visit_date: newDate,
            time_slot: timeSlot || v.time_slot,
            status: 'RESCHEDULED',
          }
        : v
    );
    this.state.siteVisits = this.state.visits;
    this.notify();
  }

  public addReport(reportData: Partial<Report>): Report {
    return this.createReport(reportData);
  }

  public addReview(reviewData: Partial<Review>): Review {
    const newId = (this.state.reviews.length > 0 ? Math.max(...this.state.reviews.map((r) => r.id)) : 0) + 1;
    const newReview: Review = {
      id: newId,
      user_id: reviewData.user_id || this.state.currentUser?.id || 1,
      user_name: reviewData.user_name || this.state.currentUser?.full_name || 'Verified Resident',
      agent_id: reviewData.agent_id,
      builder_id: reviewData.builder_id,
      agent_name: reviewData.agent_name,
      builder_name: reviewData.builder_name,
      title: reviewData.title,
      status: reviewData.status || 'PUBLISHED',
      rating: reviewData.rating || 5,
      comment: reviewData.comment || '',
      is_verified: true,
      is_published: true,
      created_at: new Date().toISOString(),
    };
    this.state.reviews = [newReview, ...this.state.reviews];
    this.notify();
    return newReview;
  }

  public addPayment(paymentData: Partial<Payment> & { description?: string }): Payment {
    const newId = (this.state.payments.length > 0 ? Math.max(...this.state.payments.map((p) => p.id)) : 0) + 1;
    const newPayment: Payment = {
      id: newId,
      user_id: paymentData.user_id || this.state.currentUser?.id || 1,
      user_name: paymentData.user_name || this.state.currentUser?.full_name || 'Customer',
      amount: paymentData.amount || 0,
      currency: paymentData.currency || 'INR',
      status: (paymentData.status as any) || 'COMPLETED',
      payment_method: paymentData.payment_method || 'CARD',
      transaction_id: paymentData.transaction_id || `TXN-${Date.now()}`,
      description: paymentData.description,
      created_at: new Date().toISOString(),
    };
    this.state.payments = [newPayment, ...this.state.payments];
    this.notify();
    return newPayment;
  }

  public updateAgentSubscription(agentIdOrPlanName: number | string, planId?: number) {
    let targetPlan: SubscriptionPlan | undefined;
    let targetAgentId: number = this.state.agents[0]?.id || 1;

    if (typeof agentIdOrPlanName === 'string') {
      targetPlan = this.state.plans.find((p) => p.name.toLowerCase() === agentIdOrPlanName.toLowerCase()) || this.state.plans[0];
    } else if (typeof agentIdOrPlanName === 'number') {
      if (planId !== undefined) {
        targetAgentId = agentIdOrPlanName;
        targetPlan = this.state.plans.find((p) => p.id === planId) || this.state.plans[0];
      } else {
        targetPlan = this.state.plans.find((p) => p.id === agentIdOrPlanName) || this.state.plans[0];
      }
    }

    if (!targetPlan) return;

    if (this.state.agents.length > 0) {
      this.state.agents[0] = {
        ...this.state.agents[0],
        subscription_plan: targetPlan.name,
      };
      this.state.currentAgent = this.state.agents[0];
    }

    const userSub: UserSubscription = {
      id: Date.now(),
      user_id: targetAgentId,
      plan_id: targetPlan.id,
      plan_name: targetPlan.name,
      start_date: new Date().toISOString(),
      end_date: new Date(Date.now() + (targetPlan.duration_days || 30) * 86400000).toISOString(),
      status: 'ACTIVE',
      auto_renew: true,
      remaining_inquiries: targetPlan.max_inquiries,
      remaining_listings: targetPlan.max_listings,
    };
    this.state.userSubscriptions = [userSub, ...this.state.userSubscriptions.filter((s) => s.user_id !== targetAgentId)];
    this.notify();
  }

  public addLocality(data: Partial<LocalityLocation>) {
    const newId = (this.state.localities.length > 0 ? Math.max(...this.state.localities.map((l) => l.id)) : 0) + 1;
    const newLoc: LocalityLocation = {
      id: newId,
      city_id: data.city_id || 1,
      name: data.name || 'New Locality',
      slug: data.slug || 'new-locality',
      pincode: data.pincode || '122001',
    };
    this.state.localities = [...this.state.localities, newLoc];
    this.notify();
  }

  public updateUserProfile(userId: number, updates: Partial<User>) {
    this.state.users = this.state.users.map((u) => (u.id === userId ? { ...u, ...updates, updated_at: new Date().toISOString() } : u));
    if (this.state.currentUser?.id === userId) {
      this.state.currentUser = { ...this.state.currentUser, ...updates, updated_at: new Date().toISOString() };
    }
    this.notify();
  }

  public updateUserStatus(userId: number, status: string | boolean) {
    const isActive = typeof status === 'boolean' ? status : status === 'ACTIVE' || status === 'active';
    this.state.users = this.state.users.map((u) => (u.id === userId ? { ...u, is_active: isActive } : u));
    this.logAdminAction('UPDATE_USER_STATUS', 'user', userId, `Updated user active status to ${isActive}`);
    this.notify();
  }

  public updateUserVerification(userId: number, isVerified: boolean) {
    this.state.users = this.state.users.map((u) => (u.id === userId ? { ...u, is_verified: isVerified } : u));
    this.logAdminAction('UPDATE_USER_STATUS', 'user', userId, `Updated user verification to ${isVerified}`);
    this.notify();
  }

  public updateUserRole(userId: number, role: any) {
    this.state.users = this.state.users.map((u) => (u.id === userId ? { ...u, role } : u));
    this.logAdminAction('UPDATE_USER_STATUS', 'user', userId, `Updated user role to ${role}`);
    this.notify();
  }

  public updateInquiryStatus(inquiryId: number, status: any) {
    this.state.inquiries = this.state.inquiries.map((inq) =>
      inq.id === inquiryId ? { ...inq, status } : inq
    );
    this.notify();
  }

  public toggleUserActive(userId: number) {
    this.state.users = this.state.users.map((u) => (u.id === userId ? { ...u, is_active: !u.is_active } : u));
    this.logAdminAction('UPDATE_USER_STATUS', 'user', userId, 'Toggled user active status');
    this.notify();
  }

  public toggleUserVerified(userId: number) {
    this.state.users = this.state.users.map((u) => (u.id === userId ? { ...u, is_verified: !u.is_verified } : u));
    this.logAdminAction('UPDATE_USER_STATUS', 'user', userId, 'Toggled user verification badge');
    this.notify();
  }

  // --- Inquiries & Lead Gatekeeper Flow (CRITICAL) ---
  public approveInquiry(inquiryId: number, adminNotes?: string) {
    this.state.inquiries = this.state.inquiries.map((inq) =>
      inq.id === inquiryId
        ? {
            ...inq,
            is_admin_approved: true,
            status: 'APPROVED',
            admin_notes: adminNotes || 'Admin confirmed broker payment. Contact details unlocked.',
          }
        : inq
    );

    // Notify agent
    const inquiry = this.state.inquiries.find((i) => i.id === inquiryId);
    if (inquiry?.agent_id) {
      const targetAgent = this.state.agents.find((a) => a.id === inquiry.agent_id);
      if (targetAgent) {
        this.addNotification({
          user_id: targetAgent.user_id,
          title: 'Lead Unlocked!',
          message: `Admin approved inquiry for ${inquiry.property_title || 'property'}. Buyer contact details are now accessible.`,
          notification_type: 'INQUIRY',
          is_read: false,
          action_url: '/agent/leads',
        });
      }
    }

    this.logAdminAction('APPROVE_INQUIRY', 'inquiry', inquiryId, adminNotes || 'Approved lead fee. Unlocked buyer contacts.');
    this.notify();
  }

  public rejectInquiry(inquiryId: number, rejectionNotes?: string) {
    this.state.inquiries = this.state.inquiries.map((inq) =>
      inq.id === inquiryId
        ? {
            ...inq,
            status: 'REJECTED',
            admin_notes: rejectionNotes || 'Inquiry flagged as spam or non-compliant.',
          }
        : inq
    );
    this.logAdminAction('REJECT_INQUIRY', 'inquiry', inquiryId, rejectionNotes || 'Rejected inquiry.');
    this.notify();
  }

  public createInquiry(data: Partial<Inquiry>): Inquiry {
    const newId = (this.state.inquiries.length > 0 ? Math.max(...this.state.inquiries.map((i) => i.id)) : 100) + 1;
    const newInquiry: Inquiry = {
      id: newId,
      user_id: data.user_id || (this.state.currentUser?.id ?? 1),
      property_id: data.property_id,
      project_id: data.project_id,
      agent_id: data.agent_id || 1,
      property_title: data.property_title,
      name: data.name || this.state.currentUser?.full_name || 'Prospective Buyer',
      email: data.email || this.state.currentUser?.email || 'buyer@example.com',
      phone: data.phone || this.state.currentUser?.phone || '+91 98000 11223',
      message: data.message || 'I am interested in this listing and request a consultation.',
      status: 'NEW',
      source: data.source || 'website_inquiry_form',
      is_admin_approved: false, // ALWAYS LOCKED FOR AGENTS UNTIL ADMIN APPROVAL
      admin_notes: null,
      created_at: new Date().toISOString(),
    };

    this.state.inquiries = [newInquiry, ...this.state.inquiries];

    // Notify Admin
    this.addNotification({
      user_id: 5, // Admin
      title: 'New Lead Inquired (Gatekeeper)',
      message: `New inquiry submitted on ${newInquiry.property_title || 'Listing'}. Awaiting broker fee clearance.`,
      notification_type: 'INQUIRY',
      is_read: false,
      action_url: '/admin/inquiries',
    });

    this.notify();
    return newInquiry;
  }

  // --- Properties Moderation & Management ---
  public approveProperty(propertyId: number) {
    this.state.properties = this.state.properties.map((p) =>
      p.id === propertyId ? { ...p, status: 'APPROVED', is_verified: true, updated_at: new Date().toISOString() } : p
    );
    this.logAdminAction('APPROVE_PROPERTY', 'property', propertyId, 'Approved property listing after verification review.');
    this.notify();
  }

  public rejectProperty(propertyId: number, reason: string) {
    this.state.properties = this.state.properties.map((p) =>
      p.id === propertyId ? { ...p, status: 'REJECTED', rejection_reason: reason, updated_at: new Date().toISOString() } : p
    );
    this.logAdminAction('REJECT_PROPERTY', 'property', propertyId, `Rejected listing. Reason: ${reason}`);
    this.notify();
  }

  public addProperty(propertyData: Partial<Property>): Property {
    const newId = (this.state.properties.length > 0 ? Math.max(...this.state.properties.map((p) => p.id)) : 0) + 1;
    const slug = (propertyData.title || 'luxury-property')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') + `-${newId}`;

    const newProp: Property = {
      id: newId,
      slug,
      title: propertyData.title || 'New Luxury Listing',
      description: propertyData.description,
      property_type: propertyData.property_type || 'apartment',
      listing_type: propertyData.listing_type || 'sell',
      status: 'PENDING_VERIFICATION', // SUBMITS TO ADMIN MODERATION QUEUE
      is_verified: false,
      is_featured: false,
      is_premium: false,
      is_active: true,
      price: propertyData.price || 10000000,
      price_per_sqft: propertyData.price_per_sqft,
      maintenance_charge: propertyData.maintenance_charge,
      security_deposit: propertyData.security_deposit,
      booking_amount: propertyData.booking_amount,
      is_price_negotiable: propertyData.is_price_negotiable ?? true,
      carpet_area: propertyData.carpet_area,
      built_up_area: propertyData.built_up_area,
      super_built_up_area: propertyData.super_built_up_area,
      plot_area: propertyData.plot_area,
      area_unit: propertyData.area_unit || 'SQFT',
      bedrooms: propertyData.bedrooms,
      bathrooms: propertyData.bathrooms,
      balconies: propertyData.balconies,
      floor_number: propertyData.floor_number,
      total_floors: propertyData.total_floors,
      furnishing_status: propertyData.furnishing_status || 'semi-furnished',
      facing: propertyData.facing || 'East',
      parking_spaces: propertyData.parking_spaces || 1,
      property_age: propertyData.property_age || 0,
      year_built: propertyData.year_built || 2024,
      construction_status: propertyData.construction_status || 'ready_to_move',
      possession_date: propertyData.possession_date || '2024-12-31',
      country_id: propertyData.country_id || 1,
      state_id: propertyData.state_id || 1,
      city_id: propertyData.city_id || 1,
      locality_id: propertyData.locality_id || 1,
      sub_locality_id: propertyData.sub_locality_id,
      city_name: propertyData.city_name || 'Gurugram',
      locality_name: propertyData.locality_name || 'Golf Course Road',
      sub_locality_name: propertyData.sub_locality_name,
      address: propertyData.address || 'Signature Enclave',
      landmark: propertyData.landmark,
      pincode: propertyData.pincode || '122002',
      owner_id: this.state.currentUser?.id,
      agent_id: this.state.currentUser?.role === 'agent' ? 1 : undefined,
      agent_name: this.state.currentUser?.role === 'agent' ? this.state.currentUser.full_name : undefined,
      rera_number: propertyData.rera_number,
      ownership_type: propertyData.ownership_type || 'Freehold',
      amenity_ids: propertyData.amenity_ids || [1, 2, 3, 4],
      residential_details: propertyData.residential_details,
      commercial_details: propertyData.commercial_details,
      plot_details: propertyData.plot_details,
      cover_image:
        propertyData.cover_image ||
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
      gallery_images: propertyData.gallery_images || [
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
      ],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    this.state.properties = [newProp, ...this.state.properties];

    // Notify admin about new submission
    this.addNotification({
      user_id: 5,
      title: 'Listing Awaiting Moderation',
      message: `"${newProp.title}" was submitted and is pending verification.`,
      notification_type: 'PROPERTY',
      is_read: false,
      action_url: '/admin/properties',
    });

    this.notify();
    return newProp;
  }

  // --- Agent Verification ---
  public verifyAgent(agentId: number) {
    this.state.agents = this.state.agents.map((a) => (a.id === agentId ? { ...a, verification_status: 'VERIFIED' } : a));
    const agent = this.state.agents.find((a) => a.id === agentId);
    if (agent) {
      this.state.users = this.state.users.map((u) => (u.id === agent.user_id ? { ...u, is_verified: true } : u));
      this.addNotification({
        user_id: agent.user_id,
        title: 'Agent Verification Approved!',
        message: 'Your broker profile and RERA credentials have been verified. Verified badge awarded.',
        notification_type: 'SYSTEM',
        is_read: false,
        action_url: '/agent/profile',
      });
    }
    this.logAdminAction('VERIFY_AGENT', 'agent', agentId, 'Verified agent RERA license and business registration.');
    this.notify();
  }

  public rejectAgent(agentId: number, reason?: string) {
    this.state.agents = this.state.agents.map((a) => (a.id === agentId ? { ...a, verification_status: 'REJECTED' } : a));
    this.logAdminAction('REJECT_AGENT', 'agent', agentId, reason || 'Agent verification rejected.');
    this.notify();
  }

  public suspendAgent(agentId: number) {
    this.state.agents = this.state.agents.map((a) => (a.id === agentId ? { ...a, verification_status: 'SUSPENDED', is_active: false } : a));
    this.logAdminAction('SUSPEND_AGENT', 'agent', agentId, 'Agent account suspended by Admin.');
    this.notify();
  }

  public updateAgentVerificationStatus(agentId: number, status: AgentVerificationStatus, reason?: string) {
    if (status === 'VERIFIED') {
      this.verifyAgent(agentId);
    } else if (status === 'SUSPENDED') {
      this.suspendAgent(agentId);
    } else if (status === 'REJECTED') {
      this.rejectAgent(agentId, reason);
    } else {
      this.state.agents = this.state.agents.map((a) => (a.id === agentId ? { ...a, verification_status: status } : a));
      this.notify();
    }
  }

  // --- Site Visits ---
  public createVisit(visitData: Partial<Visit>): Visit {
    const newId = (this.state.visits.length > 0 ? Math.max(...this.state.visits.map((v) => v.id)) : 200) + 1;
    const newVisit: Visit = {
      id: newId,
      user_id: visitData.user_id || (this.state.currentUser?.id ?? 1),
      user_name: visitData.user_name || this.state.currentUser?.full_name || 'Aditya Mehta',
      user_phone: visitData.user_phone || this.state.currentUser?.phone || '+91 98101 23456',
      property_id: visitData.property_id || 1,
      property_title: visitData.property_title || 'Featured Property',
      property_location: visitData.property_location || 'Gurugram',
      agent_id: visitData.agent_id || 1,
      agent_name: visitData.agent_name || 'Vikram Sharma',
      requested_date: visitData.requested_date || new Date().toISOString(),
      confirmed_date: null,
      status: 'REQUESTED',
      user_notes: visitData.user_notes,
      created_at: new Date().toISOString(),
    };

    this.state.visits = [newVisit, ...this.state.visits];

    // Notify agent
    this.addNotification({
      user_id: 3, // Agent Vikram Sharma
      title: 'New Site Tour Requested',
      message: `${newVisit.user_name} requested a site visit for ${newVisit.property_title}.`,
      notification_type: 'VISIT',
      is_read: false,
      action_url: '/agent/visits',
    });

    this.notify();
    return newVisit;
  }

  public confirmVisit(visitId: number, confirmedDate: string, notes?: string) {
    this.state.visits = this.state.visits.map((v) =>
      v.id === visitId
        ? {
            ...v,
            confirmed_date: confirmedDate,
            agent_notes: notes || v.agent_notes,
            status: 'CONFIRMED',
          }
        : v
    );

    const visit = this.state.visits.find((v) => v.id === visitId);
    if (visit) {
      this.addNotification({
        user_id: visit.user_id,
        title: 'Tour Slot Confirmed',
        message: `Your visit to ${visit.property_title} is confirmed for ${new Date(confirmedDate).toLocaleDateString()} at ${new Date(confirmedDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`,
        notification_type: 'VISIT',
        is_read: false,
        action_url: '/dashboard/visits',
      });
    }

    this.notify();
  }

  public cancelVisit(visitId: number, reason: string) {
    this.state.visits = this.state.visits.map((v) =>
      v.id === visitId ? { ...v, status: 'CANCELLED', cancellation_reason: reason } : v
    );
    this.notify();
  }

  // --- Reports & Complaints ---
  public createReport(reportData: Partial<Report>): Report {
    const newId = (this.state.reports.length > 0 ? Math.max(...this.state.reports.map((r) => r.id)) : 0) + 1;
    const newReport: Report = {
      id: newId,
      reporter_id: this.state.currentUser?.id || 1,
      reporter_name: this.state.currentUser?.full_name || 'Verified User',
      property_id: reportData.property_id,
      property_title: reportData.property_title,
      agent_id: reportData.agent_id,
      agent_name: reportData.agent_name,
      reason: reportData.reason || 'OTHER',
      description: reportData.description || 'Discrepancy reported by user.',
      status: 'OPEN',
      admin_notes: null,
      created_at: new Date().toISOString(),
    };

    this.state.reports = [newReport, ...this.state.reports];

    // Notify admin
    this.addNotification({
      user_id: 5,
      title: 'New Complaint Filed',
      message: `User flagged listing: "${newReport.reason}" on ${newReport.property_title || 'Listing'}.`,
      notification_type: 'SYSTEM',
      is_read: false,
      action_url: '/admin/reports',
    });

    this.notify();
    return newReport;
  }

  public resolveReport(reportId: number, adminNotes: string) {
    this.state.reports = this.state.reports.map((r) =>
      r.id === reportId
        ? {
            ...r,
            status: 'RESOLVED',
            admin_notes: adminNotes,
            resolved_by: 5,
            resolved_at: new Date().toISOString(),
          }
        : r
    );
    this.logAdminAction('RESOLVE_REPORT', 'report', reportId, adminNotes);
    this.notify();
  }

  public rejectReport(reportId: number, adminNotes: string) {
    this.state.reports = this.state.reports.map((r) =>
      r.id === reportId
        ? {
            ...r,
            status: 'REJECTED',
            admin_notes: adminNotes,
            resolved_by: 5,
            resolved_at: new Date().toISOString(),
          }
        : r
    );
    this.logAdminAction('REJECT_REPORT', 'report', reportId, adminNotes);
    this.notify();
  }

  // --- Saved Searches & Favorites ---
  public toggleFavorite(propertyId: number): boolean {
    const userId = this.state.currentUser?.id || 1;
    const exists = this.state.favorites.some((f) => f.property_id === propertyId && f.user_id === userId);
    if (exists) {
      this.state.favorites = this.state.favorites.filter((f) => !(f.property_id === propertyId && f.user_id === userId));
      this.notify();
      return false;
    } else {
      const newId = (this.state.favorites.length > 0 ? Math.max(...this.state.favorites.map((f) => f.id)) : 0) + 1;
      this.state.favorites.push({
        id: newId,
        user_id: userId,
        property_id: propertyId,
        created_at: new Date().toISOString(),
      });
      this.notify();
      return true;
    }
  }

  public isFavorite(propertyId: number): boolean {
    const userId = this.state.currentUser?.id || 1;
    return this.state.favorites.some((f) => f.property_id === propertyId && f.user_id === userId);
  }

  public saveSearch(searchData: Partial<SavedSearch>): SavedSearch {
    const newId = (this.state.savedSearches.length > 0 ? Math.max(...this.state.savedSearches.map((s) => s.id)) : 0) + 1;
    const newSearch: SavedSearch = {
      id: newId,
      user_id: this.state.currentUser?.id || 1,
      name: searchData.name || 'Custom Search Alert',
      city_name: searchData.city_name || 'Gurugram',
      locality_name: searchData.locality_name || 'Golf Course Road',
      property_type: searchData.property_type || 'apartment',
      listing_type: searchData.listing_type || 'sell',
      min_price: searchData.min_price,
      max_price: searchData.max_price,
      min_area: searchData.min_area,
      max_area: searchData.max_area,
      bedrooms: searchData.bedrooms,
      furnishing_status: searchData.furnishing_status,
      notify_new_listings: searchData.notify_new_listings ?? true,
      is_active: true,
      matching_count: Math.floor(Math.random() * 8) + 2,
      created_at: new Date().toISOString(),
    };

    this.state.savedSearches = [newSearch, ...this.state.savedSearches];
    this.notify();
    return newSearch;
  }

  public deleteSavedSearch(searchId: number) {
    this.state.savedSearches = this.state.savedSearches.filter((s) => s.id !== searchId);
    this.notify();
  }

  public toggleSearchAlert(searchId: number) {
    this.state.savedSearches = this.state.savedSearches.map((s) =>
      s.id === searchId ? { ...s, notify_new_listings: !s.notify_new_listings } : s
    );
    this.notify();
  }

  // --- Subscriptions & Payments ---
  public upgradeSubscription(planId: number): UserSubscription {
    const plan = this.state.plans.find((p) => p.id === planId) || this.state.plans[1];
    const userId = this.state.currentUser?.id || 3;
    const newSubId = (this.state.userSubscriptions.length > 0 ? Math.max(...this.state.userSubscriptions.map((s) => s.id)) : 0) + 1;

    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(startDate.getDate() + plan.duration_days);

    const newSub: UserSubscription = {
      id: newSubId,
      user_id: userId,
      plan_id: plan.id,
      plan_name: plan.name,
      start_date: startDate.toISOString(),
      end_date: endDate.toISOString(),
      status: 'ACTIVE',
      auto_renew: true,
      remaining_inquiries: plan.max_inquiries,
      remaining_listings: plan.max_listings,
    };

    this.state.userSubscriptions = [newSub, ...this.state.userSubscriptions.filter((s) => s.user_id !== userId)];

    // Create payment entry
    const newPaymentId = (this.state.payments.length > 0 ? Math.max(...this.state.payments.map((p) => p.id)) : 0) + 1;
    const newPayment: Payment = {
      id: newPaymentId,
      user_id: userId,
      user_name: this.state.currentUser?.full_name || 'Agent',
      subscription_id: plan.id,
      amount: plan.price,
      currency: 'INR',
      payment_gateway: 'RAZORPAY',
      gateway_payment_id: `pay_${Math.random().toString(36).substring(2, 11)}`,
      gateway_order_id: `order_${Math.random().toString(36).substring(2, 10)}`,
      status: 'SUCCESS',
      payment_method: 'UPI',
      created_at: new Date().toISOString(),
    };

    this.state.payments = [newPayment, ...this.state.payments];
    this.notify();
    return newSub;
  }

  public updateSubscriptionPlan(planId: number, updates: Partial<SubscriptionPlan>) {
    this.state.plans = this.state.plans.map((p) => (p.id === planId ? { ...p, ...updates } : p));
    this.logAdminAction('UPDATE_PLAN', 'subscription', planId, `Updated plan settings for ${updates.name || 'Plan'}`);
    this.notify();
  }

  // --- Amenities & Locations Admin Actions ---
  public toggleAmenityActive(amenityId: number) {
    this.state.amenities = this.state.amenities.map((a) => (a.id === amenityId ? { ...a, is_active: !a.is_active } : a));
    this.notify();
  }

  public addAmenity(amenity: Partial<Amenity>) {
    const newId = (this.state.amenities.length > 0 ? Math.max(...this.state.amenities.map((a) => a.id)) : 0) + 1;
    const newAmenity: Amenity = {
      id: newId,
      name: amenity.name || 'New Amenity',
      category: amenity.category || 'Convenience',
      description: amenity.description,
      icon: amenity.icon || 'Sparkles',
      is_active: true,
    };
    this.state.amenities.push(newAmenity);
    this.notify();
  }

  // --- Notifications ---
  public addNotification(notification: Omit<AppNotification, 'id' | 'created_at'>) {
    const newId = (this.state.notifications.length > 0 ? Math.max(...this.state.notifications.map((n) => n.id)) : 0) + 1;
    this.state.notifications = [
      {
        ...notification,
        id: newId,
        created_at: new Date().toISOString(),
      },
      ...this.state.notifications,
    ];
    this.notify();
  }

  public markNotificationRead(notificationId: number) {
    this.state.notifications = this.state.notifications.map((n) => (n.id === notificationId ? { ...n, is_read: true } : n));
    this.notify();
  }

  public markAllNotificationsRead(userId: number) {
    this.state.notifications = this.state.notifications.map((n) => (n.user_id === userId ? { ...n, is_read: true } : n));
    this.notify();
  }

  // --- Audit Logs ---
  private logAdminAction(
    action: AdminActionLog['action'],
    entity_type: AdminActionLog['entity_type'],
    entity_id: number,
    description: string
  ) {
    const newId = (this.state.actionLogs.length > 0 ? Math.max(...this.state.actionLogs.map((l) => l.id)) : 0) + 1;
    const log: AdminActionLog = {
      id: newId,
      admin_id: 5,
      admin_name: 'Platform Administrator',
      action,
      entity_type,
      entity_id,
      description,
      ip_address: '14.139.58.12',
      created_at: new Date().toISOString(),
    };
    this.state.actionLogs = [log, ...this.state.actionLogs];
  }
}

export const platformStore = new PlatformStoreManager();
