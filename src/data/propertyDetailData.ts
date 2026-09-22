import { DetailedProperty, FloorPlanItem, PropertyDocument, PropertyAgent, PropertyReview, NearbyPlace, PriceInsightData } from '../types/marketplace';
import { propertyService } from '../services/propertyService';
import { INITIAL_PROPERTIES } from './properties';

// Verified, high-definition real estate photography
const IMG_LUXURY_APT_MAIN = 'https://lh3.googleusercontent.com/aida-public/AB6AXuC53jtuT8KD7EYZNr-bENeIapghJmnw_JMWxjRNIgG1p6QWUinVIZaP6OEzxgj4ziZLrTRMgIYEyfKEAbaswksDWPlY9cDo9LQuX55_i5NaNIpmZMRfDW4iCAKfYfQQboCGMx45wT07qczaJqmq0lQYmvifTOOH2Ec4tyMLYu4zy_ixGG7NEnfUVg-0S5H3EriydV9lRY4BCn3-rDTSEoqVJJbPLis6dscICrexnf79_fsrpzaMbSjJGw';
const IMG_INTERIOR_LIVING = 'https://lh3.googleusercontent.com/aida-public/AB6AXuAjECdVZCT2VPBAMT4DnxbaFp53ZqEuiW3Qy8pU11tv1RrGo9IYKg-ML9faYtTcZhMmIuzlLeF6e76c4-3X6zRUJiUFw3I-0AQiMjDG9VRtA52mxuAH_cS1oLi_Z_LJN6TvPldHoZt8XMrLGGtW4uiCJFDew832NFRDnHCSh75Fs8tvW9imZPEMEIXiM5uBqznMnW4_7yquQA_aCuCBF-lc55oe25hAHtF8DfDqupz9hjRYgEkK-ACCHQ';
const IMG_EXTERIOR_TOWER = 'https://lh3.googleusercontent.com/aida-public/AB6AXuBV5C7VMVCG3482C8QD1nOt288eRDvrAvHJZ1mabfoEHhAY9Omfa3g0ZM2YNvAUA5mD2dvuI1qCqOztbrnA4fyq0NqeKvLhSIZoINF8uaYcdjeNcVeJcHtCH9YYZBROuwXVEmp8elv1VnHqIRAyi_BNLJrD669Y55ngqp7Oo-lQK9_LEI5gRf9gCFZv5er-FHc9VsCmW0dgocAuJiRM2md88JMDfwzc-hnzQub-peVU3dnwggEQi-XuwA';
const IMG_BEDROOM = 'https://lh3.googleusercontent.com/aida-public/AB6AXuBpsFmh056ks3hl71vGgW46wRnHgC5gnoitmllcgqives_2xyppNG2hHerpbCrSkVLmXaHtgcZYPHc7KnBoKD16FFvBq4GwETAidVsSzv4wde-xtCH7P0HKbgRflPk0mtdZvjRe_1t6U_iaLTqYxghYtXpLxODYmdtBARWefuZ7d5mdqYGVoPAgacFL0-jLh5uZ03Ayr23DgduJ_Kq9yIO6sYPdINmNflSD--423Ta6IiGNIBgDprfUKA';
const IMG_KITCHEN = 'https://lh3.googleusercontent.com/aida-public/AB6AXuB1faHdwbn5cfkD4mFCgihlzoQ0qL92z_yjkHe5Od44gvJUwDbVfv8x_CaRCVbaOMpapatX3PvOsgM1LxhAmSu0pJ5ekC7cHnly8GBHU48k9ziTwv0Vxe0wkrJbYlY5SL5_nJSh-nlyV8nI54EQPxEiQYrTOfwEkqxgg60Dmqtu4-YeTH99LH7ldvBhMglD_zDTVulDyNVPGOwjnFZr4duEKLWPOJLGvQA_AFYjLNzfDf1trX3f_Hutjg';
const IMG_BATHROOM = 'https://lh3.googleusercontent.com/aida-public/AB6AXuBreAoeV66AUudso5RIyZ4yJOdaomwJPE-l-apuEi5dz8B5PBwNebChPV9hyzgFqo1njFNy9rRpILJ1s1AlW944IwnSeygjCyjZXtiNLoJulj-LVJcknDJclw3zZiWZ7DSaDvB4sdIPolR6hkdjxlyK9pXxu8wmpT5s8Es2CxdviqlIFHYERkpKtN-MWAASNRg_r-T3PKYUieQKxSrT1WrJFe2m0fIEnJHEpLpLMYrQ8UR8Il_SgmUJQg';
const IMG_VIEW_BALCONY = 'https://lh3.googleusercontent.com/aida-public/AB6AXuDsdARgA_eX2n6KnOkxdhYXhyAeMudOS3vP4Jul9hO2RCzUmfP0P9VS7pXttR0L8PAiTHiBTD1Bl6Uc2vjf4LT7h28-oSRMpuyl8t_kfuN00QFDITwp2iHWr6QjSlEV4K1Gyl3ZiX_4qpCbkGmS0k_optQjzlG0PWq0YQ7xnRTZYh54f3-DSLpGZ_qR7tM_8m2H0U3vbPqLvjf5Uc7I21llN_Gnc2cUAI6YUg8sFMHHFrSZ6vtuN3z_Kg';
const IMG_COMMERCIAL = 'https://lh3.googleusercontent.com/aida-public/AB6AXuBcL9RP8JyhmchlX6-qsQqUfp9pou8tLKCOcmAaKtC-ip0qc_gnYjfbNNGK2H_4rYtFbDQtgGHxK87SCIyeLivkFlaCNgpguhrkS-DTCOjuOGqbtUC7zbnhGG3AImm58C-CKuZC1i-rrYyNZxK8HPivk3HcdvrVnrM_zly-flZ7zFVD12T62ENtsN-AppL0FJZsAPGs0Kfi5KnMgBj5XF9M7Ny0-gQ9-g396WCCxEZ3JZBr-lbNvBmJlw';
const IMG_LAND = 'https://lh3.googleusercontent.com/aida-public/AB6AXuDpfMrSR6j8voR20LaaqvUKFtP_8suaM1J5MULvvIMMjwAE9NfurmZqjteHh0OMo-8_yJjPOG1yEU81PpNuE4I5FcKi0izKG5SA9Hdh51Sz1PJkx80UDrVxaI6xuQnHAiARN1N_tcRLP4O2_VXaaeXbQS0jZKkS19LndZoXnrkJQh9sTjd71RfeDPMN_gR6VPqMjW_1la0uViZiD3h5UkZNNMjSdweIPattNh6lK2zqzzyDQMtZS33zdA';

// Floor plan vector SVG placeholders (realistic architectural blueprints)
const FP_SVG_2BHK = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="100%" height="100%"><rect width="800" height="600" fill="%23f8fafc"/><rect x="40" y="40" width="720" height="520" fill="none" stroke="%23334155" stroke-width="4"/><line x1="400" y1="40" x2="400" y2="560" stroke="%2364748b" stroke-width="3"/><line x1="40" y1="320" x2="400" y2="320" stroke="%2364748b" stroke-width="3"/><line x1="400" y1="300" x2="760" y2="300" stroke="%2364748b" stroke-width="3"/><rect x="60" y="60" width="320" height="240" fill="%23e2e8f0" fill-opacity="0.4"/><text x="140" y="160" font-family="sans-serif" font-size="20" font-weight="bold" fill="%231e293b">MASTER BEDROOM</text><text x="170" y="195" font-family="sans-serif" font-size="15" fill="%2364748b">14\u0027 0\u0022 x 12\u0027 6\u0022</text><rect x="420" y="60" width="320" height="220" fill="%23e2e8f0" fill-opacity="0.4"/><text x="510" y="150" font-family="sans-serif" font-size="20" font-weight="bold" fill="%231e293b">BEDROOM 2</text><text x="530" y="185" font-family="sans-serif" font-size="15" fill="%2364748b">12\u0027 0\u0022 x 11\u0027 0\u0022</text><rect x="60" y="340" width="320" height="200" fill="%23e2e8f0" fill-opacity="0.4"/><text x="140" y="420" font-family="sans-serif" font-size="20" font-weight="bold" fill="%231e293b">LIVING &amp; DINING</text><text x="165" y="455" font-family="sans-serif" font-size="15" fill="%2364748b">20\u0027 6\u0022 x 13\u0027 0\u0022</text><rect x="420" y="320" width="180" height="220" fill="%23e2e8f0" fill-opacity="0.4"/><text x="460" y="420" font-family="sans-serif" font-size="18" font-weight="bold" fill="%231e293b">KITCHEN</text><text x="450" y="450" font-family="sans-serif" font-size="14" fill="%2364748b">10\u0027 0\u0022 x 8\u0027 6\u0022</text><rect x="620" y="320" width="120" height="220" fill="%23cbd5e1" fill-opacity="0.5"/><text x="635" y="420" font-family="sans-serif" font-size="14" font-weight="bold" fill="%231e293b">BALCONY</text><text x="635" y="445" font-family="sans-serif" font-size="12" fill="%2364748b">6\u0027 Wide</text><circle cx="60" cy="440" r="16" fill="%232563eb"/><text x="56" y="445" fill="%23fff" font-size="14" font-weight="bold">E</text></svg>';
const FP_SVG_3BHK = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="100%" height="100%"><rect width="800" height="600" fill="%23f8fafc"/><rect x="30" y="30" width="740" height="540" fill="none" stroke="%231e293b" stroke-width="4"/><line x1="280" y1="30" x2="280" y2="570" stroke="%23475569" stroke-width="2.5"/><line x1="540" y1="30" x2="540" y2="570" stroke="%23475569" stroke-width="2.5"/><line x1="280" y1="280" x2="770" y2="280" stroke="%23475569" stroke-width="2.5"/><line x1="30" y1="340" x2="280" y2="340" stroke="%23475569" stroke-width="2.5"/><rect x="50" y="50" width="210" height="270" fill="%23e2e8f0" fill-opacity="0.4"/><text x="65" y="160" font-family="sans-serif" font-size="16" font-weight="bold" fill="%230f172a">MASTER SUITE</text><text x="85" y="190" font-family="sans-serif" font-size="13" fill="%2364748b">16\u0027 0\u0022 x 13\u0027 6\u0022</text><rect x="300" y="50" width="220" height="210" fill="%23e2e8f0" fill-opacity="0.4"/><text x="345" y="140" font-family="sans-serif" font-size="16" font-weight="bold" fill="%230f172a">BEDROOM 2</text><text x="350" y="170" font-family="sans-serif" font-size="13" fill="%2364748b">13\u0027 0\u0022 x 12\u0027 0\u0022</text><rect x="560" y="50" width="190" height="210" fill="%23e2e8f0" fill-opacity="0.4"/><text x="590" y="140" font-family="sans-serif" font-size="16" font-weight="bold" fill="%230f172a">BEDROOM 3</text><text x="600" y="170" font-family="sans-serif" font-size="13" fill="%2364748b">12\u0027 0\u0022 x 11\u0027 0\u0022</text><rect x="300" y="300" width="310" height="250" fill="%23e2e8f0" fill-opacity="0.4"/><text x="360" y="410" font-family="sans-serif" font-size="18" font-weight="bold" fill="%230f172a">GRAND LIVING &amp; DINING</text><text x="410" y="445" font-family="sans-serif" font-size="14" fill="%2364748b">24\u0027 6\u0022 x 15\u0027 0\u0022</text><rect x="50" y="360" width="210" height="190" fill="%23e2e8f0" fill-opacity="0.4"/><text x="100" y="440" font-family="sans-serif" font-size="16" font-weight="bold" fill="%230f172a">KITCHEN &amp; UTILITY</text><text x="110" y="470" font-family="sans-serif" font-size="13" fill="%2364748b">12\u0027 6\u0022 x 9\u0027 0\u0022</text><rect x="630" y="300" width="120" height="250" fill="%23cbd5e1" fill-opacity="0.6"/><text x="645" y="420" font-family="sans-serif" font-size="14" font-weight="bold" fill="%230f172a">DECK</text><text x="640" y="445" font-family="sans-serif" font-size="12" fill="%2364748b">7\u0027 Wide</text><circle cx="50" cy="460" r="16" fill="%232563eb"/><text x="46" y="465" fill="%23fff" font-size="14" font-weight="bold">E</text></svg>';
const FP_SVG_4BHK = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="100%" height="100%"><rect width="800" height="600" fill="%23f8fafc"/><rect x="20" y="20" width="760" height="560" fill="none" stroke="%230f172a" stroke-width="4"/><line x1="260" y1="20" x2="260" y2="580" stroke="%23334155" stroke-width="2"/><line x1="520" y1="20" x2="520" y2="580" stroke="%23334155" stroke-width="2"/><line x1="260" y1="300" x2="780" y2="300" stroke="%23334155" stroke-width="2"/><line x1="20" y1="260" x2="260" y2="260" stroke="%23334155" stroke-width="2"/><rect x="40" y="40" width="200" height="200" fill="%23e2e8f0" fill-opacity="0.5"/><text x="50" y="130" font-family="sans-serif" font-size="15" font-weight="bold" fill="%230f172a">PRESIDENTIAL SUITE</text><text x="75" y="160" font-family="sans-serif" font-size="12" fill="%2364748b">18\u0027 0\u0022 x 15\u0027 0\u0022</text><rect x="280" y="40" width="220" height="240" fill="%23e2e8f0" fill-opacity="0.5"/><text x="325" y="140" font-family="sans-serif" font-size="15" font-weight="bold" fill="%230f172a">BEDROOM 2</text><text x="335" y="170" font-family="sans-serif" font-size="12" fill="%2364748b">14\u0027 6\u0022 x 13\u0027 0\u0022</text><rect x="540" y="40" width="220" height="240" fill="%23e2e8f0" fill-opacity="0.5"/><text x="585" y="140" font-family="sans-serif" font-size="15" font-weight="bold" fill="%230f172a">BEDROOM 3</text><text x="595" y="170" font-family="sans-serif" font-size="12" fill="%2364748b">13\u0027 6\u0022 x 12\u0027 6\u0022</text><rect x="40" y="280" width="200" height="280" fill="%23e2e8f0" fill-opacity="0.5"/><text x="65" y="410" font-family="sans-serif" font-size="15" font-weight="bold" fill="%230f172a">BEDROOM 4 / STUDY</text><text x="80" y="440" font-family="sans-serif" font-size="12" fill="%2364748b">12\u0027 0\u0022 x 11\u0027 6\u0022</text><rect x="280" y="320" width="340" height="240" fill="%23e2e8f0" fill-opacity="0.5"/><text x="330" y="420" font-family="sans-serif" font-size="18" font-weight="bold" fill="%230f172a">DOUBLE HEIGHT LIVING</text><text x="380" y="455" font-family="sans-serif" font-size="13" fill="%2364748b">28\u0027 0\u0022 x 16\u0027 0\u0022</text><rect x="640" y="320" width="120" height="240" fill="%23cbd5e1" fill-opacity="0.6"/><text x="660" y="430" font-family="sans-serif" font-size="14" font-weight="bold" fill="%230f172a">TERRACE</text><text x="660" y="455" font-family="sans-serif" font-size="12" fill="%2364748b">8\u0027 Wide</text><circle cx="40" cy="380" r="16" fill="%232563eb"/><text x="36" y="385" fill="%23fff" font-size="14" font-weight="bold">E</text></svg>';

// 8 Comprehensive Detailed Properties matching the requirements
export const DETAILED_PROPERTIES: DetailedProperty[] = [
  // 1. Primary Prompt Example: 3 BHK Luxury Apartment Sector 57 Gurgaon
  {
    id: 'prop-sec57-3bhk',
    slug: '3-bhk-luxury-apartment-sector-57-gurgaon',
    title: '3 BHK Luxury Apartment',
    description: `Experience contemporary urban living in this thoughtfully designed 3 BHK residence in Sector 57, Gurgaon. Set in a low-density, manicured high-rise community right along Golf Course Extension Road, this residence blends architectural elegance with daily functional convenience.

The home features expansive floor-to-ceiling double-glazed French windows that bathe the living and dining quarters in natural sunlight throughout the morning. Imported Italian Botticino marble spans across the entertaining zones, while bedrooms feature warm engineered wood finishes and custom walk-in wardrobe provisions.

Designed for discerning homeowners seeking both serenity and rapid connectivity to Cyber City and Rapid Metro, this property stands ready for immediate occupation with complete occupancy certification, clean freehold documentation, and high-specification clubhouse privileges.`,
    propertyType: 'Apartment',
    listingType: 'sale',
    status: 'Ready to Move',
    price: 12500000,
    priceDisplay: '₹ 1.25 Cr',
    pricePerSqFt: '₹ 6,756 / sq.ft',
    numericPricePerSqft: 6756,
    area: 1850,
    areaUnit: 'sq.ft',
    areaDisplay: '1,850 sq.ft',
    carpetArea: 1620,
    carpetAreaDisplay: '1,620 sq.ft',
    bhk: '3 BHK',
    bathrooms: 3,
    parking: 2,
    floor: '12th Floor',
    floorNumber: '12 of 24',
    totalFloors: 24,
    facing: 'East',
    ageOfProperty: '1-5 Years',
    ownership: 'Freehold',
    location: 'Sector 57, Golf Course Extension Road',
    locality: 'Sector 57',
    city: 'Gurgaon',
    state: 'Haryana',
    coordinates: { lat: 28.4326, lng: 77.0866 },
    images: [
      IMG_LUXURY_APT_MAIN,
      IMG_INTERIOR_LIVING,
      IMG_EXTERIOR_TOWER,
      IMG_BEDROOM,
      IMG_KITCHEN,
      IMG_BATHROOM,
      IMG_VIEW_BALCONY,
    ],
    galleryCategories: [
      { category: 'All', images: [IMG_LUXURY_APT_MAIN, IMG_INTERIOR_LIVING, IMG_EXTERIOR_TOWER, IMG_BEDROOM, IMG_KITCHEN, IMG_BATHROOM, IMG_VIEW_BALCONY] },
      { category: 'Living Room', images: [IMG_INTERIOR_LIVING, IMG_VIEW_BALCONY] },
      { category: 'Bedroom', images: [IMG_BEDROOM] },
      { category: 'Kitchen', images: [IMG_KITCHEN] },
      { category: 'Bathroom', images: [IMG_BATHROOM] },
      { category: 'Exterior', images: [IMG_EXTERIOR_TOWER, IMG_LUXURY_APT_MAIN] },
      { category: 'View', images: [IMG_VIEW_BALCONY] }
    ],
    amenities: [
      'Swimming Pool', 'Gym', 'Club House', '24×7 Security', 'CCTV', 'Lift', 
      'Power Backup', 'Parking', 'Garden', "Children's Play Area", 'Jogging Track', 
      'Visitor Parking', 'EV Charging Station', 'Badminton Court', 'Fire Fighting System',
      'Intercom Facility', 'Rainwater Harvesting', 'Community Hall'
    ],
    featuresGrid: [
      { label: 'Property Type', value: 'Apartment' },
      { label: 'Transaction', value: 'For Sale (Resale/New)' },
      { label: 'Built-up Area', value: '1,850 sq.ft' },
      { label: 'Carpet Area', value: '1,620 sq.ft' },
      { label: 'Furnishing', value: 'Semi Furnished' },
      { label: 'Floor', value: '12 of 24' },
      { label: 'Facing', value: 'East' },
      { label: 'Age', value: '2 Years' },
      { label: 'Ownership', value: 'Freehold' },
      { label: 'Availability', value: 'Ready to Move' },
      { label: 'Water Supply', value: 'Municipal Corporation + Borewell' },
      { label: 'Power Backup', value: '100% Full Backup (10 kVA)' }
    ],
    floorPlans: [
      {
        id: 'fp-2bhk',
        name: 'Compact 2 BHK Layout',
        bhk: '2 BHK',
        builtUpArea: '1,320 sq.ft',
        carpetArea: '1,120 sq.ft',
        facing: 'North-East',
        priceEstimate: '₹ 89.5 L',
        image: FP_SVG_2BHK,
        bedrooms: 2,
        bathrooms: 2,
        balconies: 2,
        roomsDescription: ['Master Bedroom (14x12.5 ft)', 'Bedroom 2 (12x11 ft)', 'Living & Dining (20.5x13 ft)', 'Modular Kitchen', '2 Attached Baths']
      },
      {
        id: 'fp-3bhk',
        name: 'Standard 3 BHK Royal Residence',
        bhk: '3 BHK',
        builtUpArea: '1,850 sq.ft',
        carpetArea: '1,620 sq.ft',
        facing: 'East Facing',
        priceEstimate: '₹ 1.25 Cr',
        image: FP_SVG_3BHK,
        bedrooms: 3,
        bathrooms: 3,
        balconies: 3,
        roomsDescription: ['Master Suite (16x13.5 ft)', 'Guest Bedroom (13x12 ft)', 'Kids Room (12x11 ft)', 'Grand Living (24.5x15 ft)', 'Utility Deck']
      },
      {
        id: 'fp-4bhk',
        name: 'Sky Penthouse 4 BHK Unit',
        bhk: '4 BHK',
        builtUpArea: '2,680 sq.ft',
        carpetArea: '2,310 sq.ft',
        facing: 'East-North Triple Cross',
        priceEstimate: '₹ 1.88 Cr',
        image: FP_SVG_4BHK,
        bedrooms: 4,
        bathrooms: 4,
        balconies: 4,
        roomsDescription: ['Presidential Suite (18x15 ft)', '3 En-Suite Bedrooms', 'Double Height Lounge', 'Servant Quarters', 'Private Sky Terrace']
      }
    ],
    documents: [
      { id: 'doc-1', title: 'HRERA Registration Certificate', type: 'PDF', size: '2.4 MB', status: 'Verified', url: '#', verifiedBy: 'Town & Country Planning' },
      { id: 'doc-2', title: 'Standard Sale Agreement & Draft Deed', type: 'PDF', size: '1.8 MB', status: 'Available', url: '#' },
      { id: 'doc-3', title: 'Sanctioned Architectural Floor Plan', type: 'PDF', size: '4.2 MB', status: 'Available', url: '#' },
      { id: 'doc-4', title: 'Occupancy Certificate (OC) & Fire NOC', type: 'PDF', size: '3.1 MB', status: 'Verified', url: '#' }
    ],
    agent: {
      name: 'Rahul Sharma',
      role: 'Property Consultant',
      agency: 'Apex Realty Advisory LLP',
      verified: true,
      rating: 4.8,
      reviewsCount: 128,
      activeListings: 128,
      responseTime: 'Response within 15 minutes',
      phone: '+91 98101 23456',
      whatsapp: '+919810123456',
      avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=256&q=80',
      experienceYears: 9
    },
    reviews: [
      {
        id: 'rev-1',
        author: 'Vikramaditya Sengupta',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=128&q=80',
        rating: 5,
        date: '14 Jan 2026',
        title: 'Outstanding build quality and serene sector',
        comment: 'Living here for past 11 months. The cross-ventilation in the 12th floor flat is unmatched. Security is attentive and Sector 57 markets are within 300 meters walk.',
        helpfulCount: 19,
        verifiedResident: true,
        userType: 'Resident Owner'
      },
      {
        id: 'rev-2',
        author: 'Dr. Shalini Kapoor',
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=128&q=80',
        rating: 4.5,
        date: '02 Feb 2026',
        title: 'Great connectivity to Artemis and Golf Course Ext',
        comment: 'Very quiet society with high-speed elevators and well maintained clubhouse. Parking aisles are broad enough for large SUVs.',
        helpfulCount: 12,
        verifiedResident: true,
        userType: 'Resident Owner'
      },
      {
        id: 'rev-3',
        author: 'Arunav Mathur',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=128&q=80',
        rating: 4.5,
        date: '28 Dec 2025',
        title: 'Appreciation has been phenomenal',
        comment: 'Invested during early phase. Maintenance charge is fair at ₹3.5/sq.ft and water pressure is consistent.',
        helpfulCount: 8,
        verifiedResident: false,
        userType: 'Investor'
      }
    ],
    nearbyPlaces: [
      { category: 'Metro', name: 'Huda City Centre (Millennium City)', distance: '3.2 km', time: '8 mins drive' },
      { category: 'Metro', name: 'Rapid Metro Sector 56 Station', distance: '1.5 km', time: '4 mins drive' },
      { category: 'School', name: 'The Shri Ram School Aravali', distance: '1.8 km', time: '5 mins drive' },
      { category: 'School', name: 'DPS International School', distance: '2.5 km', time: '7 mins drive' },
      { category: 'Hospital', name: 'Artemis Hospital Sector 51', distance: '2.4 km', time: '6 mins drive' },
      { category: 'Hospital', name: 'Fortis Memorial Research Institute', distance: '4.1 km', time: '11 mins drive' },
      { category: 'Mall', name: 'South Point Mall (Golf Course Rd)', distance: '2.1 km', time: '6 mins drive' },
      { category: 'Mall', name: 'Ardee Mall & Metro Station', distance: '3.5 km', time: '9 mins drive' },
      { category: 'Airport', name: 'Indira Gandhi International Airport (T3)', distance: '24.0 km', time: '32 mins via NH-48' }
    ],
    priceInsight: {
      propertyPrice: 12500000,
      priceDisplay: '₹ 1.25 Cr',
      pricePerSqFt: '₹ 6,756 / sq.ft',
      numericPricePerSqFt: 6756,
      localityAverage: '₹ 6,450 / sq.ft',
      numericLocalityAverage: 6450,
      growth1Yr: '+8.4%',
      growth3Yr: '+26.8%',
      investmentScore: 89,
      trend: [
        { year: '2023', pricePerSqFt: 5400, localityAvg: 5180 },
        { year: '2024', pricePerSqFt: 5950, localityAvg: 5690 },
        { year: '2025', pricePerSqFt: 6380, localityAvg: 6100 },
        { year: '2026', pricePerSqFt: 6756, localityAvg: 6450 }
      ]
    },
    postedBy: 'Agent',
    verified: true,
    featured: true,
    reraApproved: true,
    reraId: 'HRERA-PKL-GGM-1204-2023',
    furnishing: 'Semi-Furnished',
    createdAt: '2026-03-12'
  },

  // 2. 4 BHK Signature Luxury Villa DLF Phase 1 Gurgaon
  {
    id: 'prop-dlf-villa-4bhk',
    slug: '4-bhk-signature-villa-dlf-phase-1-gurgaon',
    title: '4 BHK Signature Private Villa',
    description: `A masterstroke in standalone residential architecture, this 4 BHK luxury villa in DLF Phase 1 represents the pinnacle of private living. Situated on an east-facing corner plot overlooking manicured private tree-lined boulevards, the home affords consummate privacy.

Featuring 3,200 sq.ft of built-up elegance, the ground level is anchored by a double-height formal reception lounge, custom imported Italian show kitchen with Miele integrated appliances, and a secluded guest wing. The upper tier reveals a lavish master suite with private Jacuzzi and sun terrace.

Complete with private elevators, two covered multi-car garage bays, dedicated domestic staff accommodations, and comprehensive solar panel integration.`,
    propertyType: 'Villa',
    listingType: 'sale',
    status: 'Ready to Move',
    price: 38000000,
    priceDisplay: '₹ 3.80 Cr',
    pricePerSqFt: '₹ 11,875 / sq.ft',
    numericPricePerSqft: 11875,
    area: 3200,
    areaUnit: 'sq.ft',
    areaDisplay: '3,200 sq.ft',
    carpetArea: 2850,
    carpetAreaDisplay: '2,850 sq.ft',
    bhk: '4 BHK',
    bathrooms: 4,
    parking: 3,
    floor: 'Ground + 2 Floors',
    floorNumber: 'Independent G+2',
    totalFloors: 3,
    facing: 'North',
    ageOfProperty: '0-1 Years',
    ownership: 'Freehold',
    location: 'DLF Phase 1, Near Golf Course Road',
    locality: 'DLF Phase 1',
    city: 'Gurgaon',
    state: 'Haryana',
    coordinates: { lat: 28.4789, lng: 77.0982 },
    images: [
      'https://lh3.googleusercontent.com/aida-public/AB6AXuB1faHdwbn5cfkD4mFCgihlzoQ0qL92z_yjkHe5Od44gvJUwDbVfv8x_CaRCVbaOMpapatX3PvOsgM1LxhAmSu0pJ5ekC7cHnly8GBHU48k9ziTwv0Vxe0wkrJbYlY5SL5_nJSh-nlyV8nI54EQPxEiQYrTOfwEkqxgg60Dmqtu4-YeTH99LH7ldvBhMglD_zDTVulDyNVPGOwjnFZr4duEKLWPOJLGvQA_AFYjLNzfDf1trX3f_Hutjg',
      IMG_INTERIOR_LIVING,
      IMG_BEDROOM,
      IMG_KITCHEN,
      IMG_VIEW_BALCONY
    ],
    galleryCategories: [
      { category: 'All', images: ['https://lh3.googleusercontent.com/aida-public/AB6AXuB1faHdwbn5cfkD4mFCgihlzoQ0qL92z_yjkHe5Od44gvJUwDbVfv8x_CaRCVbaOMpapatX3PvOsgM1LxhAmSu0pJ5ekC7cHnly8GBHU48k9ziTwv0Vxe0wkrJbYlY5SL5_nJSh-nlyV8nI54EQPxEiQYrTOfwEkqxgg60Dmqtu4-YeTH99LH7ldvBhMglD_zDTVulDyNVPGOwjnFZr4duEKLWPOJLGvQA_AFYjLNzfDf1trX3f_Hutjg', IMG_INTERIOR_LIVING, IMG_BEDROOM, IMG_KITCHEN, IMG_VIEW_BALCONY] },
      { category: 'Exterior', images: ['https://lh3.googleusercontent.com/aida-public/AB6AXuB1faHdwbn5cfkD4mFCgihlzoQ0qL92z_yjkHe5Od44gvJUwDbVfv8x_CaRCVbaOMpapatX3PvOsgM1LxhAmSu0pJ5ekC7cHnly8GBHU48k9ziTwv0Vxe0wkrJbYlY5SL5_nJSh-nlyV8nI54EQPxEiQYrTOfwEkqxgg60Dmqtu4-YeTH99LH7ldvBhMglD_zDTVulDyNVPGOwjnFZr4duEKLWPOJLGvQA_AFYjLNzfDf1trX3f_Hutjg'] },
      { category: 'Living Room', images: [IMG_INTERIOR_LIVING] },
      { category: 'Bedroom', images: [IMG_BEDROOM] },
      { category: 'Kitchen', images: [IMG_KITCHEN] }
    ],
    amenities: [
      'Private Swimming Pool', 'Private Elevator', 'Landscaped Terrace Lawn', '24×7 Security', 
      'Smart Home Automation', 'Solar Rooftop', 'Covered Car Porch', 'Servant Quarters', 'CCTV Security'
    ],
    featuresGrid: [
      { label: 'Property Type', value: 'Private Villa / Kothi' },
      { label: 'Transaction', value: 'For Sale' },
      { label: 'Plot Area', value: '350 sq.yd' },
      { label: 'Built-up Area', value: '3,200 sq.ft' },
      { label: 'Furnishing', value: 'Fully Furnished' },
      { label: 'Configuration', value: 'G+2 Standalone' },
      { label: 'Facing', value: 'North' },
      { label: 'Age', value: '1 Year' },
      { label: 'Ownership', value: 'Freehold Title' }
    ],
    floorPlans: [
      {
        id: 'fp-villa-main',
        name: 'Villa Ground & First Level Layout',
        bhk: '4 BHK',
        builtUpArea: '3,200 sq.ft',
        carpetArea: '2,850 sq.ft',
        facing: 'North Facing Plot',
        image: FP_SVG_4BHK,
        bedrooms: 4,
        bathrooms: 4,
        balconies: 3,
        roomsDescription: ['Ground Formal Living', 'Italian Kitchen', 'Guest Suite', 'First Floor 3 En-Suite Bedrooms', 'Rooftop Lounge']
      }
    ],
    documents: [
      { id: 'doc-v1', title: 'DLF Conveyance Deed & Freehold Registry', type: 'PDF', size: '3.8 MB', status: 'Verified', url: '#' },
      { id: 'doc-v2', title: 'DTCP Sanctioned Building Plan', type: 'PDF', size: '4.5 MB', status: 'Available', url: '#' }
    ],
    agent: {
      name: 'Simran Khurana',
      role: 'Luxury Villa Specialist',
      agency: 'Elite Estates Gurugram',
      verified: true,
      rating: 4.9,
      reviewsCount: 84,
      activeListings: 42,
      responseTime: 'Response within 10 minutes',
      phone: '+91 98712 34567',
      whatsapp: '+919871234567',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80',
      experienceYears: 12
    },
    reviews: [
      {
        id: 'rev-v1',
        author: 'Rajiv Mehra',
        rating: 5,
        date: '10 Feb 2026',
        title: 'Rare standalone gem in DLF Phase 1',
        comment: 'Uncompromising construction quality. Wide roads, mature neem trees, and quick access to Sikanderpur and Cyber Hub.',
        helpfulCount: 14,
        verifiedResident: true
      }
    ],
    nearbyPlaces: [
      { category: 'Metro', name: 'Sikanderpur Metro Interchange', distance: '1.2 km', time: '3 mins' },
      { category: 'Mall', name: 'Cyber Hub Dining Promenade', distance: '2.5 km', time: '7 mins' },
      { category: 'Hospital', name: 'Max Super Speciality Hospital', distance: '3.0 km', time: '8 mins' }
    ],
    priceInsight: {
      propertyPrice: 38000000,
      priceDisplay: '₹ 3.80 Cr',
      pricePerSqFt: '₹ 11,875 / sq.ft',
      numericPricePerSqFt: 11875,
      localityAverage: '₹ 11,200 / sq.ft',
      numericLocalityAverage: 11200,
      growth1Yr: '+12.1%',
      growth3Yr: '+34.5%',
      investmentScore: 94,
      trend: [
        { year: '2023', pricePerSqFt: 9200, localityAvg: 8800 },
        { year: '2024', pricePerSqFt: 10100, localityAvg: 9600 },
        { year: '2025', pricePerSqFt: 11000, localityAvg: 10400 },
        { year: '2026', pricePerSqFt: 11875, localityAvg: 11200 }
      ]
    },
    postedBy: 'Agent',
    verified: true,
    featured: true,
    reraApproved: true,
    createdAt: '2026-02-28'
  },

  // 3. 2 BHK Modern High-Rise Apartment Sector 104 Noida
  {
    id: 'prop-sec104-2bhk',
    slug: '2-bhk-modern-apartment-sector-104-noida',
    title: '2 BHK Modern High-Rise Apartment',
    description: `Sunlit residential apartment adjacent to the popular Sector 104 high-street retail hub in Noida. Situated on an elevated floor with panoramic views of the Yamuna floodplains green belt.

Features double-glazed acoustic windows, vitrified tiles, modular kitchen with chimney and piped gas connection, and wide running balconies. 

Triple-tier gated biometric security, landscaped jogging tracks, clubhouse with heated pool, and EV charging points make this an ideal home for young families and corporate professionals working in Expressway IT corridors.`,
    propertyType: 'Apartment',
    listingType: 'sale',
    status: 'Ready to Move',
    price: 8500000,
    priceDisplay: '₹ 85.0 L',
    pricePerSqFt: '₹ 6,800 / sq.ft',
    numericPricePerSqft: 6800,
    area: 1250,
    areaUnit: 'sq.ft',
    areaDisplay: '1,250 sq.ft',
    carpetArea: 1020,
    carpetAreaDisplay: '1,020 sq.ft',
    bhk: '2 BHK',
    bathrooms: 2,
    parking: 1,
    floor: '9th Floor',
    floorNumber: '9 of 21',
    totalFloors: 21,
    facing: 'North-East',
    ageOfProperty: '0-1 Years',
    ownership: 'Freehold',
    location: 'Sector 104, Noida Expressway Corridor',
    locality: 'Sector 104',
    city: 'Noida',
    state: 'Uttar Pradesh',
    coordinates: { lat: 28.5321, lng: 77.3689 },
    images: [
      IMG_EXTERIOR_TOWER,
      IMG_INTERIOR_LIVING,
      IMG_BEDROOM,
      IMG_KITCHEN
    ],
    galleryCategories: [
      { category: 'All', images: [IMG_EXTERIOR_TOWER, IMG_INTERIOR_LIVING, IMG_BEDROOM, IMG_KITCHEN] },
      { category: 'Exterior', images: [IMG_EXTERIOR_TOWER] },
      { category: 'Living Room', images: [IMG_INTERIOR_LIVING] }
    ],
    amenities: ['Gym', 'Swimming Pool', 'Club House', 'Power Backup', 'Lift', 'Parking', '24×7 Security', 'Jogging Track', 'CCTV'],
    featuresGrid: [
      { label: 'Property Type', value: 'Apartment' },
      { label: 'Transaction', value: 'For Sale' },
      { label: 'Built-up Area', value: '1,250 sq.ft' },
      { label: 'Carpet Area', value: '1,020 sq.ft' },
      { label: 'Furnishing', value: 'Semi-Furnished' },
      { label: 'Floor', value: '9 of 21' },
      { label: 'Facing', value: 'North-East' },
      { label: 'Age', value: 'New' }
    ],
    floorPlans: [
      {
        id: 'fp-noida-2bhk',
        name: '2 BHK Smart Family Layout',
        bhk: '2 BHK',
        builtUpArea: '1,250 sq.ft',
        carpetArea: '1,020 sq.ft',
        facing: 'North-East',
        image: FP_SVG_2BHK,
        bedrooms: 2,
        bathrooms: 2,
        balconies: 2,
        roomsDescription: ['Master Suite (13.5x12 ft)', 'Second Bedroom (11.5x11 ft)', 'Living Hall', 'Balcony Deck']
      }
    ],
    documents: [
      { id: 'doc-n1', title: 'UPRERA Registration Copy', type: 'PDF', size: '2.1 MB', status: 'Verified', url: '#' },
      { id: 'doc-n2', title: 'Noida Authority Allotment Letter', type: 'PDF', size: '1.9 MB', status: 'Verified', url: '#' }
    ],
    agent: {
      name: 'Mohit Tandon',
      role: 'Expressway Portfolio Specialist',
      agency: 'Noida Prime Realtors',
      verified: true,
      rating: 4.7,
      reviewsCount: 65,
      activeListings: 54,
      responseTime: 'Response within 20 minutes',
      phone: '+91 98118 90123',
      whatsapp: '+919811890123',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=256&q=80'
    },
    reviews: [
      {
        id: 'rev-n1',
        author: 'Ananya Roy',
        rating: 5,
        date: '22 Jan 2026',
        title: 'Food street is right across the road',
        comment: 'Sector 104 market has the best cafes. Connectivity to Delhi via Kalindi Kunj is barely 15 mins.',
        helpfulCount: 9,
        verifiedResident: true
      }
    ],
    nearbyPlaces: [
      { category: 'Metro', name: 'Sector 76 Metro Station', distance: '2.0 km', time: '6 mins' },
      { category: 'Hospital', name: 'Jaypee Hospital Sector 128', distance: '3.4 km', time: '8 mins' },
      { category: 'School', name: 'Lotus Valley International', distance: '2.8 km', time: '7 mins' }
    ],
    priceInsight: {
      propertyPrice: 8500000,
      priceDisplay: '₹ 85.0 L',
      pricePerSqFt: '₹ 6,800 / sq.ft',
      numericPricePerSqFt: 6800,
      localityAverage: '₹ 6,550 / sq.ft',
      numericLocalityAverage: 6550,
      growth1Yr: '+7.8%',
      growth3Yr: '+22.4%',
      investmentScore: 86,
      trend: [
        { year: '2023', pricePerSqFt: 5200, localityAvg: 5050 },
        { year: '2024', pricePerSqFt: 5800, localityAvg: 5600 },
        { year: '2025', pricePerSqFt: 6350, localityAvg: 6100 },
        { year: '2026', pricePerSqFt: 6800, localityAvg: 6550 }
      ]
    },
    postedBy: 'Builder',
    verified: true,
    featured: true,
    reraApproved: true,
    createdAt: '2026-03-01'
  },

  // 4. 4 BHK Sea-Facing Penthouse Worli Mumbai
  {
    id: 'prop-worli-4bhk',
    slug: '4-bhk-sea-facing-penthouse-worli-mumbai',
    title: '4 BHK Sea-Facing Sky Penthouse',
    description: `Perched on the 38th floor of Worli's premier sea-front tower, this trophy residence delivers unobstructed 270-degree vistas of the Arabian Sea and the iconic Bandra-Worli Sea Link.

Custom-finished by international architectural designers, the penthouse includes direct private elevator access, double-height ceilings in the ocean lounge, and an infinity plunge pool on the private sky terrace.

Surrounded by Mumbai's finest Michelin-standard dining, private members' clubs, and corporate headquarters.`,
    propertyType: 'Penthouse',
    listingType: 'sale',
    status: 'Ready to Move',
    price: 145000000,
    priceDisplay: '₹ 14.50 Cr',
    pricePerSqFt: '₹ 32,222 / sq.ft',
    numericPricePerSqft: 32222,
    area: 4500,
    areaUnit: 'sq.ft',
    areaDisplay: '4,500 sq.ft',
    carpetArea: 3920,
    carpetAreaDisplay: '3,920 sq.ft',
    bhk: '4 BHK',
    bathrooms: 5,
    parking: 4,
    floor: '38th Floor',
    floorNumber: '38 of 42',
    totalFloors: 42,
    facing: 'West',
    ageOfProperty: '0-1 Years',
    ownership: 'Freehold',
    location: 'Worli Sea Face, South Mumbai',
    locality: 'Worli',
    city: 'Mumbai',
    state: 'Maharashtra',
    coordinates: { lat: 19.0144, lng: 72.8152 },
    images: [
      IMG_VIEW_BALCONY,
      IMG_LUXURY_APT_MAIN,
      IMG_INTERIOR_LIVING,
      IMG_BEDROOM,
      IMG_BATHROOM
    ],
    galleryCategories: [
      { category: 'All', images: [IMG_VIEW_BALCONY, IMG_LUXURY_APT_MAIN, IMG_INTERIOR_LIVING, IMG_BEDROOM, IMG_BATHROOM] },
      { category: 'View', images: [IMG_VIEW_BALCONY] },
      { category: 'Living Room', images: [IMG_INTERIOR_LIVING] }
    ],
    amenities: [
      'Private Plunge Pool', 'Helipad Access', 'Concierge Service', 'Infinity Pool', 
      'Club House', 'Spa & Sauna', 'Gym', 'Valet Parking', '24×7 Security'
    ],
    featuresGrid: [
      { label: 'Property Type', value: 'Sea-Facing Penthouse' },
      { label: 'Built-up Area', value: '4,500 sq.ft' },
      { label: 'Carpet Area', value: '3,920 sq.ft' },
      { label: 'Balconies', value: 'Wrap-around Sea Deck' },
      { label: 'Furnishing', value: 'Designer Furnished' },
      { label: 'Facing', value: 'West (Sea Facing)' },
      { label: 'Floor', value: '38 of 42' }
    ],
    floorPlans: [
      {
        id: 'fp-worli-4bhk',
        name: 'Sky Penthouse Complete Floorplate',
        bhk: '4 BHK',
        builtUpArea: '4,500 sq.ft',
        carpetArea: '3,920 sq.ft',
        facing: 'West Facing Arabian Sea',
        image: FP_SVG_4BHK,
        bedrooms: 4,
        bathrooms: 5,
        balconies: 4,
        roomsDescription: ['Master Ocean Wing', '3 VIP Suites', 'Formal Sea Salon', 'Wine Cellar', 'Private Infinity Deck']
      }
    ],
    documents: [
      { id: 'doc-m1', title: 'MahaRERA Registered Certificate', type: 'PDF', size: '3.1 MB', status: 'Verified', url: '#' },
      { id: 'doc-m2', title: 'Share Certificate & Title Clearance Report', type: 'PDF', size: '4.8 MB', status: 'Verified', url: '#' }
    ],
    agent: {
      name: 'Farhan Contractor',
      role: 'South Mumbai Private Wealth Advisor',
      agency: 'Worli Prime Residences',
      verified: true,
      rating: 5.0,
      reviewsCount: 92,
      activeListings: 18,
      responseTime: 'Response within 5 minutes',
      phone: '+91 98200 11223',
      whatsapp: '+919820011223',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=256&q=80'
    },
    reviews: [
      {
        id: 'rev-w1',
        author: 'Nadir Godiwalla',
        rating: 5,
        date: '18 Jan 2026',
        title: 'Spectacular sunset over the sea link',
        comment: 'The acoustic sealing is remarkable. You gaze at the Arabian Sea without any city sound intrusion.',
        helpfulCount: 24,
        verifiedResident: true
      }
    ],
    nearbyPlaces: [
      { category: 'Highway', name: 'Bandra-Worli Sea Link Toll', distance: '1.1 km', time: '3 mins' },
      { category: 'Hospital', name: 'Podar Hospital Worli', distance: '1.4 km', time: '4 mins' },
      { category: 'Mall', name: 'High Street Phoenix / Palladium', distance: '2.2 km', time: '7 mins' }
    ],
    priceInsight: {
      propertyPrice: 145000000,
      priceDisplay: '₹ 14.50 Cr',
      pricePerSqFt: '₹ 32,222 / sq.ft',
      numericPricePerSqFt: 32222,
      localityAverage: '₹ 30,500 / sq.ft',
      numericLocalityAverage: 30500,
      growth1Yr: '+9.2%',
      growth3Yr: '+31.0%',
      investmentScore: 95,
      trend: [
        { year: '2023', pricePerSqFt: 25000, localityAvg: 24000 },
        { year: '2024', pricePerSqFt: 27500, localityAvg: 26200 },
        { year: '2025', pricePerSqFt: 30000, localityAvg: 28500 },
        { year: '2026', pricePerSqFt: 32222, localityAvg: 30500 }
      ]
    },
    postedBy: 'Agent',
    verified: true,
    featured: true,
    reraApproved: true,
    createdAt: '2026-02-15'
  },

  // 5. 3 BHK Luxury Gated High-Rise Whitefield Bangalore
  {
    id: 'prop-whitefield-3bhk',
    slug: '3-bhk-luxury-gated-apartment-whitefield-bangalore',
    title: '3 BHK Garden View Luxury Home',
    description: `Set within a sprawling 18-acre green campus in Whitefield, Bangalore, this 3 BHK apartment offers tranquil suburban living moments from ITPL and international tech parks.

Features 10-foot ceiling heights, cross-ventilated north-east facing layout, wide balcony looking down onto an organic fruit orchard, and pre-fitted EV charging port in the basement.

The society hosts an Olympic-length swimming pool, 4 badminton courts, a clubhouse library, and on-site kindergarten.`,
    propertyType: 'Apartment',
    listingType: 'sale',
    status: 'Ready to Move',
    price: 15500000,
    priceDisplay: '₹ 1.55 Cr',
    pricePerSqFt: '₹ 7,948 / sq.ft',
    numericPricePerSqft: 7948,
    area: 1950,
    areaUnit: 'sq.ft',
    areaDisplay: '1,950 sq.ft',
    carpetArea: 1680,
    carpetAreaDisplay: '1,680 sq.ft',
    bhk: '3 BHK',
    bathrooms: 3,
    parking: 2,
    floor: '7th Floor',
    floorNumber: '7 of 18',
    totalFloors: 18,
    facing: 'North-East',
    ageOfProperty: '1-5 Years',
    ownership: 'Freehold',
    location: 'Whitefield Main Road, Near ITPL',
    locality: 'Whitefield',
    city: 'Bangalore',
    state: 'Karnataka',
    coordinates: { lat: 12.9698, lng: 77.7500 },
    images: [
      IMG_LUXURY_APT_MAIN,
      IMG_INTERIOR_LIVING,
      IMG_BEDROOM,
      IMG_EXTERIOR_TOWER
    ],
    galleryCategories: [
      { category: 'All', images: [IMG_LUXURY_APT_MAIN, IMG_INTERIOR_LIVING, IMG_BEDROOM, IMG_EXTERIOR_TOWER] },
      { category: 'Living Room', images: [IMG_INTERIOR_LIVING] },
      { category: 'Bedroom', images: [IMG_BEDROOM] }
    ],
    amenities: ['Olympic Pool', 'Badminton Court', 'Club House', 'Gym', 'Jogging Track', 'Power Backup', '24×7 Security', 'Library'],
    featuresGrid: [
      { label: 'Property Type', value: 'Apartment' },
      { label: 'Built-up Area', value: '1,950 sq.ft' },
      { label: 'Carpet Area', value: '1,680 sq.ft' },
      { label: 'Furnishing', value: 'Semi-Furnished' },
      { label: 'Facing', value: 'North-East' },
      { label: 'Floor', value: '7 of 18' }
    ],
    floorPlans: [
      {
        id: 'fp-blr-3bhk',
        name: '3 BHK Eco-Garden Layout',
        bhk: '3 BHK',
        builtUpArea: '1,950 sq.ft',
        carpetArea: '1,680 sq.ft',
        image: FP_SVG_3BHK,
        bedrooms: 3,
        bathrooms: 3,
        balconies: 3,
        roomsDescription: ['Master Suite', '2 Guest Rooms', 'Open Kitchen', 'Balcony overlooking orchard']
      }
    ],
    documents: [
      { id: 'doc-b1', title: 'Karnataka RERA Certificate', type: 'PDF', size: '2.6 MB', status: 'Verified', url: '#' },
      { id: 'doc-b2', title: 'BBMP A-Khata Certificate', type: 'PDF', size: '1.4 MB', status: 'Verified', url: '#' }
    ],
    agent: {
      name: 'Karthik Rao',
      role: 'Bangalore East Specialist',
      agency: 'TechCity Realty Partners',
      verified: true,
      rating: 4.8,
      reviewsCount: 110,
      activeListings: 72,
      responseTime: 'Response within 15 minutes',
      phone: '+91 98450 67890',
      whatsapp: '+919845067890',
      avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=256&q=80'
    },
    reviews: [
      {
        id: 'rev-b1',
        author: 'Siddharth Iyer',
        rating: 5,
        date: '04 Jan 2026',
        title: 'Purple Line metro made commute effortless',
        comment: 'Whitefield metro station is 5 minutes walk. Zero traffic hassle to Indiranagar on weekends.',
        helpfulCount: 15,
        verifiedResident: true
      }
    ],
    nearbyPlaces: [
      { category: 'Metro', name: 'Kadugodi / Whitefield Metro Station', distance: '800 m', time: '4 mins walk' },
      { category: 'IT Park', name: 'International Tech Park Bangalore (ITPL)', distance: '1.8 km', time: '6 mins' },
      { category: 'Mall', name: 'Nexus Shantiniketan Mall', distance: '2.4 km', time: '7 mins' }
    ],
    priceInsight: {
      propertyPrice: 15500000,
      priceDisplay: '₹ 1.55 Cr',
      pricePerSqFt: '₹ 7,948 / sq.ft',
      numericPricePerSqFt: 7948,
      localityAverage: '₹ 7,600 / sq.ft',
      numericLocalityAverage: 7600,
      growth1Yr: '+8.9%',
      growth3Yr: '+28.5%',
      investmentScore: 91,
      trend: [
        { year: '2023', pricePerSqFt: 6200, localityAvg: 5900 },
        { year: '2024', pricePerSqFt: 6800, localityAvg: 6500 },
        { year: '2025', pricePerSqFt: 7400, localityAvg: 7050 },
        { year: '2026', pricePerSqFt: 7948, localityAvg: 7600 }
      ]
    },
    postedBy: 'Builder',
    verified: true,
    featured: true,
    reraApproved: true,
    createdAt: '2026-03-08'
  },

  // 6. Fully Furnished 3 BHK Rental Golf Course Road Gurgaon
  {
    id: 'prop-rent-gc-3bhk',
    slug: '3-bhk-furnished-luxury-rental-golf-course-road-gurgaon',
    title: '3 BHK Fully Furnished Luxury Rental',
    description: `Impeccably appointed corporate residence available on Golf Course Road, Sector 54 Gurgaon. Move in tomorrow with just your suitcases.

Includes imported designer Scandinavian furniture, 75-inch OLED TV with Dolby Atmos surround sound, double-door smart refrigerator, dishwasher, and motorized blackout blinds.

Walking distance to Sector 53-54 Rapid Metro station and 10 minutes drive to One Horizon Center. Dedicated 2 reserved car parking spots.`,
    propertyType: 'Apartment',
    listingType: 'rent',
    status: 'Ready to Move',
    price: 85000,
    priceDisplay: '₹ 85,000 / mo',
    pricePerSqFt: '₹ 45 / sq.ft/mo',
    numericPricePerSqft: 45,
    area: 1900,
    areaUnit: 'sq.ft',
    areaDisplay: '1,900 sq.ft',
    carpetArea: 1650,
    carpetAreaDisplay: '1,650 sq.ft',
    bhk: '3 BHK',
    bathrooms: 3,
    parking: 2,
    floor: '16th Floor',
    floorNumber: '16 of 28',
    totalFloors: 28,
    facing: 'North',
    ageOfProperty: '1-5 Years',
    ownership: 'Freehold',
    location: 'Sector 54, Golf Course Road, Gurgaon',
    locality: 'Sector 54',
    city: 'Gurgaon',
    state: 'Haryana',
    coordinates: { lat: 28.4412, lng: 77.1023 },
    images: [
      IMG_INTERIOR_LIVING,
      IMG_BEDROOM,
      IMG_KITCHEN,
      IMG_BATHROOM,
      IMG_VIEW_BALCONY
    ],
    galleryCategories: [
      { category: 'All', images: [IMG_INTERIOR_LIVING, IMG_BEDROOM, IMG_KITCHEN, IMG_BATHROOM, IMG_VIEW_BALCONY] },
      { category: 'Living Room', images: [IMG_INTERIOR_LIVING] },
      { category: 'Bedroom', images: [IMG_BEDROOM] },
      { category: 'Kitchen', images: [IMG_KITCHEN] }
    ],
    amenities: ['Fully Furnished', 'Gym', 'Swimming Pool', 'Club House', 'Power Backup', '24×7 Security', 'Housekeeping Service', 'Tennis Court'],
    featuresGrid: [
      { label: 'Property Type', value: 'Apartment' },
      { label: 'Transaction', value: 'For Rent' },
      { label: 'Monthly Rent', value: '₹ 85,000 / month' },
      { label: 'Security Deposit', value: '2 Months (₹ 1.70 L)' },
      { label: 'Furnishing', value: 'Fully Furnished' },
      { label: 'Floor', value: '16 of 28' },
      { label: 'Availability', value: 'Immediate' }
    ],
    floorPlans: [
      {
        id: 'fp-rent-3bhk',
        name: '3 BHK Furnished Executive Floorplan',
        bhk: '3 BHK',
        builtUpArea: '1,900 sq.ft',
        carpetArea: '1,650 sq.ft',
        image: FP_SVG_3BHK,
        bedrooms: 3,
        bathrooms: 3,
        balconies: 2,
        roomsDescription: ['Master Suite', '2 Guest Bedrooms', 'Gourmet Kitchen', 'Balcony Lounge']
      }
    ],
    documents: [
      { id: 'doc-r1', title: 'Standard Corporate Lease Agreement Draft', type: 'PDF', size: '1.2 MB', status: 'Available', url: '#' },
      { id: 'doc-r2', title: 'Society NOC & Tenant Verification Form', type: 'PDF', size: '850 KB', status: 'Available', url: '#' }
    ],
    agent: {
      name: 'Pooja Bhatnagar',
      role: 'Expat & Corporate Leasing Head',
      agency: 'Gurgaon Relocation Services',
      verified: true,
      rating: 4.9,
      reviewsCount: 78,
      activeListings: 35,
      responseTime: 'Response within 10 minutes',
      phone: '+91 98105 55667',
      whatsapp: '+919810555667',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=256&q=80'
    },
    reviews: [
      {
        id: 'rev-r1',
        author: 'Marcus Weber',
        rating: 5,
        date: '12 Jan 2026',
        title: 'Perfect for multinational executives',
        comment: 'Leased through Pooja for my 2-year assignment. Everything works seamlessly, maintenance team responds within hours.',
        helpfulCount: 11,
        verifiedResident: true
      }
    ],
    nearbyPlaces: [
      { category: 'Metro', name: 'Sector 53-54 Rapid Metro', distance: '450 m', time: '5 mins walk' },
      { category: 'IT Park', name: 'One Horizon Center Corporate Offices', distance: '1.5 km', time: '4 mins drive' },
      { category: 'Hospital', name: 'Paras Health Hospital', distance: '2.2 km', time: '6 mins drive' }
    ],
    priceInsight: {
      propertyPrice: 85000,
      priceDisplay: '₹ 85,000 / mo',
      pricePerSqFt: '₹ 45 / sq.ft/mo',
      numericPricePerSqFt: 45,
      localityAverage: '₹ 42 / sq.ft/mo',
      numericLocalityAverage: 42,
      growth1Yr: '+6.5%',
      growth3Yr: '+18.2%',
      investmentScore: 88,
      trend: [
        { year: '2023', pricePerSqFt: 36, localityAvg: 34 },
        { year: '2024', pricePerSqFt: 39, localityAvg: 37 },
        { year: '2025', pricePerSqFt: 42, localityAvg: 40 },
        { year: '2026', pricePerSqFt: 45, localityAvg: 42 }
      ]
    },
    postedBy: 'Agent',
    verified: true,
    featured: true,
    createdAt: '2026-03-05'
  },

  // 7. Commercial Grade-A Corporate Office Cyber City Gurgaon
  {
    id: 'prop-comm-cybercity',
    slug: 'grade-a-corporate-office-cyber-city-gurgaon',
    title: 'Grade-A Corporate Office Space',
    description: `Prestigious commercial office suite located within DLF Cyber City, Gurugram. Fully furnished plug-and-play setup boasting 120 dedicated workstations, 4 executive director cabins, 2 boardrooms equipped with Cisco video conferencing, and a private cafeteria.

Features LEED Platinum sustainability certification, 100% DG power redundancy, centralized chilled-water HVAC with MERV-13 air filtration, and direct indoor skywalk access to Rapid Metro Cyber Hub station.`,
    propertyType: 'Office',
    listingType: 'commercial',
    status: 'Ready to Move',
    price: 36000000,
    priceDisplay: '₹ 3.60 Cr',
    pricePerSqFt: '₹ 15,000 / sq.ft',
    numericPricePerSqft: 15000,
    area: 2400,
    areaUnit: 'sq.ft',
    areaDisplay: '2,400 sq.ft',
    carpetArea: 2050,
    carpetAreaDisplay: '2,050 sq.ft',
    bathrooms: 4,
    parking: 4,
    floor: '6th Floor',
    floorNumber: '6 of 14',
    totalFloors: 14,
    facing: 'North-East',
    ageOfProperty: '1-5 Years',
    ownership: 'Freehold',
    location: 'DLF Cyber City, Building 10, Gurgaon',
    locality: 'Cyber City',
    city: 'Gurgaon',
    state: 'Haryana',
    coordinates: { lat: 28.4952, lng: 77.0891 },
    images: [
      IMG_COMMERCIAL,
      IMG_EXTERIOR_TOWER,
      IMG_INTERIOR_LIVING
    ],
    galleryCategories: [
      { category: 'All', images: [IMG_COMMERCIAL, IMG_EXTERIOR_TOWER, IMG_INTERIOR_LIVING] },
      { category: 'Exterior', images: [IMG_EXTERIOR_TOWER] }
    ],
    amenities: ['100% Power Backup', 'Central AC', 'High-Speed Lifts', 'Visitor Parking', 'CCTV', 'Fire Safety', 'Cafeteria', 'Conference Rooms'],
    featuresGrid: [
      { label: 'Property Type', value: 'Commercial Office' },
      { label: 'Workstations', value: '120 Seats Ready' },
      { label: 'Built-up Area', value: '2,400 sq.ft' },
      { label: 'Cabins', value: '4 Director Cabins' },
      { label: 'Board Rooms', value: '2 (14-seater)' },
      { label: 'Parking', value: '4 Reserved Basement' }
    ],
    floorPlans: [
      {
        id: 'fp-office',
        name: 'Floor Layout - Plug & Play Corporate Office',
        bhk: 'Commercial',
        builtUpArea: '2,400 sq.ft',
        carpetArea: '2,050 sq.ft',
        image: FP_SVG_3BHK,
        bedrooms: 0,
        bathrooms: 4,
        balconies: 0,
        roomsDescription: ['Open Workstation Bay', 'Conference Room', 'Server Room', 'Cafeteria']
      }
    ],
    documents: [
      { id: 'doc-c1', title: 'Commercial Occupancy Certificate', type: 'PDF', size: '3.4 MB', status: 'Verified', url: '#' },
      { id: 'doc-c2', title: 'Fire & Structural Safety Clearance', type: 'PDF', size: '2.1 MB', status: 'Verified', url: '#' }
    ],
    agent: {
      name: 'Deepak Singhania',
      role: 'Commercial Asset Director',
      agency: 'Corporate Capital Realty',
      verified: true,
      rating: 4.9,
      reviewsCount: 140,
      activeListings: 85,
      responseTime: 'Response within 15 minutes',
      phone: '+91 98110 33445',
      whatsapp: '+919811033445',
      avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=256&q=80'
    },
    reviews: [
      {
        id: 'rev-c1',
        author: 'Gaurav Jain',
        rating: 5,
        date: '20 Jan 2026',
        title: 'Ideal corporate address with supreme footfall',
        comment: 'Our fintech firm operates here. High-grade infrastructure, reliable fiber connectivity and prestige value.',
        helpfulCount: 18,
        verifiedResident: true
      }
    ],
    nearbyPlaces: [
      { category: 'Metro', name: 'Cyber City Rapid Metro Station', distance: '150 m', time: '2 mins walk' },
      { category: 'Airport', name: 'IGI Airport T3', distance: '12 km', time: '18 mins drive' }
    ],
    priceInsight: {
      propertyPrice: 36000000,
      priceDisplay: '₹ 3.60 Cr',
      pricePerSqFt: '₹ 15,000 / sq.ft',
      numericPricePerSqFt: 15000,
      localityAverage: '₹ 14,200 / sq.ft',
      numericLocalityAverage: 14200,
      growth1Yr: '+9.8%',
      growth3Yr: '+29.0%',
      investmentScore: 92,
      trend: [
        { year: '2023', pricePerSqFt: 11500, localityAvg: 11000 },
        { year: '2024', pricePerSqFt: 12800, localityAvg: 12200 },
        { year: '2025', pricePerSqFt: 14000, localityAvg: 13300 },
        { year: '2026', pricePerSqFt: 15000, localityAvg: 14200 }
      ]
    },
    postedBy: 'Agent',
    verified: true,
    featured: true,
    createdAt: '2026-02-20'
  },

  // 8. Freehold Residential Villa Plot Sohna Road Gurgaon
  {
    id: 'prop-land-sohna',
    slug: 'freehold-residential-villa-plot-sohna-road-gurgaon',
    title: 'Freehold Gated Villa Plot',
    description: `A rare collector's residential plot situated in a gated township along Sohna Elevated Road (NH-248A), Gurugram. 250 square yards of clear freehold titled land ready for immediate G+4 construction under Haryana builder floor guidelines.

The township features 40-foot wide asphalt roads, underground cabling, municipal water supply, a 5-acre central botanical park, and boundary wall security with 24×7 guard patrols.

Just 15 minutes non-stop signal-free drive to Rajiv Chowk and Subhash Chowk via the newly operational elevated expressway.`,
    propertyType: 'Residential Plot',
    listingType: 'land',
    status: 'Ready to Move',
    price: 19500000,
    priceDisplay: '₹ 1.95 Cr',
    pricePerSqFt: '₹ 8,667 / sq.yd',
    numericPricePerSqft: 8667,
    area: 2250,
    areaUnit: 'sq.ft',
    areaDisplay: '250 sq.yd (2,250 sq.ft)',
    carpetArea: 2250,
    carpetAreaDisplay: '250 sq.yd',
    parking: 2,
    facing: 'North-East',
    ownership: 'Freehold',
    location: 'Sohna Elevated Corridor, Sector 33, Gurgaon',
    locality: 'Sohna Road',
    city: 'Gurgaon',
    state: 'Haryana',
    coordinates: { lat: 28.3512, lng: 77.0621 },
    images: [
      IMG_LAND,
      IMG_VIEW_BALCONY,
      IMG_EXTERIOR_TOWER
    ],
    galleryCategories: [
      { category: 'All', images: [IMG_LAND, IMG_VIEW_BALCONY, IMG_EXTERIOR_TOWER] },
      { category: 'Exterior', images: [IMG_LAND] }
    ],
    amenities: ['Gated Township', 'Boundary Wall', 'Underground Electricity', 'Water Connection', '40ft Wide Road', 'Street Lights', 'Security Guard'],
    featuresGrid: [
      { label: 'Property Type', value: 'Residential Plot' },
      { label: 'Transaction', value: 'For Sale' },
      { label: 'Plot Size', value: '250 sq.yd (2,250 sq.ft)' },
      { label: 'Dimensions', value: '30 ft Frontage x 75 ft Depth' },
      { label: 'Facing', value: 'North-East' },
      { label: 'Road Width', value: '40 Feet Wide' },
      { label: 'Permissible Floors', value: 'Stilt + 4 Floors' },
      { label: 'Ownership', value: 'Freehold Individual Deed' }
    ],
    floorPlans: [
      {
        id: 'fp-land-plot',
        name: 'Plot Demarcation & Boundary Blueprint',
        bhk: 'Plot',
        builtUpArea: '250 sq.yd',
        carpetArea: '250 sq.yd',
        image: FP_SVG_2BHK,
        bedrooms: 0,
        bathrooms: 0,
        balconies: 0,
        roomsDescription: ['Corner Demarcation', 'Road Frontage 30 ft', 'Rear Depth 75 ft']
      }
    ],
    documents: [
      { id: 'doc-l1', title: 'Town & Country Planning Registry & Mutation', type: 'PDF', size: '2.8 MB', status: 'Verified', url: '#' },
      { id: 'doc-l2', title: 'Tehsildar Land Title Search & Demarcation Certificate', type: 'PDF', size: '3.6 MB', status: 'Verified', url: '#' }
    ],
    agent: {
      name: 'Harpal Singh',
      role: 'Land & Plots Authority',
      agency: 'Gurugram Land Bank Advisory',
      verified: true,
      rating: 4.8,
      reviewsCount: 115,
      activeListings: 60,
      responseTime: 'Response within 15 minutes',
      phone: '+91 98180 44556',
      whatsapp: '+919818044556',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=256&q=80'
    },
    reviews: [
      {
        id: 'rev-l1',
        author: 'Dharmendra Yadav',
        rating: 5,
        date: '28 Jan 2026',
        title: 'Clear papers and high appreciation potential',
        comment: 'Registry was completed at Sohna Tehsil in 3 days. Gated society has security and underground power cables already laid.',
        helpfulCount: 16,
        verifiedResident: true
      }
    ],
    nearbyPlaces: [
      { category: 'Highway', name: 'Sohna Elevated Highway Entry', distance: '500 m', time: '2 mins' },
      { category: 'School', name: 'GD Goenka World School', distance: '3.0 km', time: '6 mins' },
      { category: 'Hospital', name: 'Medanta Medicity (via Rajiv Chowk)', distance: '14.0 km', time: '16 mins' }
    ],
    priceInsight: {
      propertyPrice: 19500000,
      priceDisplay: '₹ 1.95 Cr',
      pricePerSqFt: '₹ 8,667 / sq.yd',
      numericPricePerSqFt: 8667,
      localityAverage: '₹ 8,200 / sq.yd',
      numericLocalityAverage: 8200,
      growth1Yr: '+11.5%',
      growth3Yr: '+38.2%',
      investmentScore: 93,
      trend: [
        { year: '2023', pricePerSqFt: 6200, localityAvg: 5800 },
        { year: '2024', pricePerSqFt: 7100, localityAvg: 6700 },
        { year: '2025', pricePerSqFt: 8000, localityAvg: 7500 },
        { year: '2026', pricePerSqFt: 8667, localityAvg: 8200 }
      ]
    },
    postedBy: 'Agent',
    verified: true,
    featured: true,
    createdAt: '2026-03-02'
  },
  // 9. Freehold Residential Plot Sector 82 Faridabad (Card 4: prop-4 / land-1)
  {
    id: 'land-1',
    slug: 'freehold-residential-plot-sector-82-faridabad',
    title: 'Freehold Residential Plot',
    description: `Clear-titled, freehold residential parcel within an upscale master-planned gated township in Sector 82, Faridabad. Ready for immediate construction with wide 18-meter black-topped avenues, underground power lines, and clear registry ownership.

Positioned conveniently near the BPTP Bridge and Bata Chowk Metro Station, this plot benefits from rapid connectivity to Mathura Road (NH-19) and the FNG Expressway corridor. Complete with boundary wall, water connections, street lighting, and dedicated security.`,
    propertyType: 'Residential Plot',
    listingType: 'land',
    status: 'Ready to Move',
    price: 4500000,
    priceDisplay: '₹ 45 Lakh',
    pricePerSqFt: '₹ 9,000 / sq.yd',
    numericPricePerSqft: 9000,
    area: 500,
    areaUnit: 'sq.yd',
    areaDisplay: '500 sq.yd',
    carpetArea: 500,
    carpetAreaDisplay: '500 sq.yd',
    parking: 2,
    facing: 'East',
    ownership: 'Freehold',
    location: 'Sector 82, Greater Faridabad, Faridabad',
    locality: 'Sector 82',
    city: 'Faridabad',
    state: 'Haryana',
    coordinates: { lat: 28.3842, lng: 77.3482 },
    images: [
      IMG_LAND,
      IMG_VIEW_BALCONY,
      IMG_EXTERIOR_TOWER
    ],
    galleryCategories: [
      { category: 'All', images: [IMG_LAND, IMG_VIEW_BALCONY, IMG_EXTERIOR_TOWER] },
      { category: 'Exterior', images: [IMG_LAND] }
    ],
    amenities: ['Gated Boundary Wall', 'Underground Utilities', 'Street Lighting & CCTV', 'Landscaped Central Park', 'Rainwater Harvesting', 'Clear Registry Ownership'],
    featuresGrid: [
      { label: 'Property Type', value: 'Residential Plot' },
      { label: 'Transaction', value: 'For Sale' },
      { label: 'Plot Area', value: '500 sq.yd' },
      { label: 'Facing', value: 'East' },
      { label: 'Road Width', value: '60 Feet Wide Road' },
      { label: 'Permissible Floors', value: 'Ground + 3 Floors' },
      { label: 'Ownership', value: 'Freehold' },
      { label: 'RERA ID', value: 'HRERA-PKL-FBD-291-2023' }
    ],
    floorPlans: [
      {
        id: 'fp-land-fbd-1',
        name: 'Plot Layout & Boundary Blueprint',
        bhk: 'Plot',
        builtUpArea: '500 sq.yd',
        carpetArea: '500 sq.yd',
        image: FP_SVG_2BHK,
        bedrooms: 0,
        bathrooms: 0,
        balconies: 0,
        roomsDescription: ['Clear Boundary Demarcation', '60ft Wide Road Access', 'Underground Utility Trench']
      }
    ],
    documents: [
      { id: 'doc-fbd-1', title: 'Freehold Registry Deed', type: 'PDF', size: '2.4 MB', status: 'Verified', url: '#' },
      { id: 'doc-fbd-2', title: 'Township Sanction Layout', type: 'PDF', size: '3.1 MB', status: 'Available', url: '#' },
      { id: 'doc-fbd-3', title: 'HRERA Registration Certificate', type: 'PDF', size: '1.2 MB', status: 'Verified', url: '#' }
    ],
    agent: {
      name: 'Sunil Kataria',
      role: 'Land & Plots Specialist',
      agency: '99 HECTARES Prime Advisory',
      verified: true,
      rating: 4.9,
      reviewsCount: 84,
      activeListings: 42,
      responseTime: 'Within 10 minutes',
      phone: '+91 98109 87654',
      whatsapp: '+919810987654',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&q=80',
      experienceYears: 10
    },
    reviews: [
      {
        id: 'rev-fbd-1',
        author: 'Mohit Chawla',
        rating: 5,
        date: '14 Feb 2026',
        title: 'Clear registry plot in prime sector',
        comment: 'Very wide roads and peaceful sector layout. Registry and mutation was completely smooth.',
        helpfulCount: 11,
        verifiedResident: true
      }
    ],
    nearbyPlaces: [
      { category: 'Metro', name: 'Bata Chowk Metro Station', distance: '3.2 km', time: '8 mins' },
      { category: 'School', name: 'Delhi Public School Sector 81', distance: '1.5 km', time: '4 mins' },
      { category: 'Hospital', name: 'Amrita Multi-Speciality Hospital', distance: '3.8 km', time: '9 mins' },
      { category: 'Mall', name: 'Puri High Street 81', distance: '1.2 km', time: '3 mins' }
    ],
    priceInsight: {
      propertyPrice: 4500000,
      priceDisplay: '₹ 45 Lakh',
      pricePerSqFt: '₹ 9,000 / sq.yd',
      numericPricePerSqFt: 9000,
      localityAverage: '₹ 8,500 / sq.yd',
      numericLocalityAverage: 8500,
      growth1Yr: '+14.2%',
      growth3Yr: '+42.5%',
      investmentScore: 94,
      trend: [
        { year: '2023', pricePerSqFt: 6300, localityAvg: 6000 },
        { year: '2024', pricePerSqFt: 7200, localityAvg: 6800 },
        { year: '2025', pricePerSqFt: 8100, localityAvg: 7600 },
        { year: '2026', pricePerSqFt: 9000, localityAvg: 8500 }
      ]
    },
    postedBy: 'Owner',
    verified: true,
    featured: true,
    createdAt: '2026-03-14'
  }
];

// ID alias map connecting all IDs used in featured cards, marketplace, and detailed datasets
const PROPERTY_ID_ALIAS_MAP: Record<string, string> = {
  'prop-1': '3-bhk-luxury-apartment-sector-57-gurgaon',
  'prop-sec57-3bhk': '3-bhk-luxury-apartment-sector-57-gurgaon',
  'sale-1': '3-bhk-luxury-apartment-sector-57-gurgaon',

  'prop-2': '4-bhk-signature-villa-dlf-phase-1-gurgaon',
  'prop-dlf-4bhk': '4-bhk-signature-villa-dlf-phase-1-gurgaon',
  'sale-2': '4-bhk-signature-villa-dlf-phase-1-gurgaon',

  'prop-3': '2-bhk-modern-apartment-sector-104-noida',
  'prop-noida-2bhk': '2-bhk-modern-apartment-sector-104-noida',
  'sale-3': '2-bhk-modern-apartment-sector-104-noida',

  'prop-4': 'freehold-residential-plot-sector-82-faridabad',
  'land-1': 'freehold-residential-plot-sector-82-faridabad',

  'prop-5': '4-bhk-sea-facing-penthouse-worli-mumbai',
  'prop-mumbai-penthouse': '4-bhk-sea-facing-penthouse-worli-mumbai',
  'sale-4': '4-bhk-sea-facing-penthouse-worli-mumbai',

  'prop-6': '3-bhk-luxury-gated-apartment-whitefield-bangalore',
  'prop-bangalore-3bhk': '3-bhk-luxury-gated-apartment-whitefield-bangalore',

  'prop-7': 'grade-a-corporate-office-cyber-city-gurgaon',
  'prop-comm-cyber-office': 'grade-a-corporate-office-cyber-city-gurgaon',
  'comm-1': 'grade-a-corporate-office-cyber-city-gurgaon',

  'prop-8': '3-bhk-furnished-luxury-rental-golf-course-road-gurgaon',
  'prop-rent-gc-3bhk': '3-bhk-furnished-luxury-rental-golf-course-road-gurgaon',
  'rent-1': '3-bhk-furnished-luxury-rental-golf-course-road-gurgaon'
};

// Helper: Get detailed property by slug or id, with automatic enrichment fallback for ANY property
export function getDetailedPropertyBySlug(slugOrId: string): DetailedProperty | undefined {
  if (!slugOrId || slugOrId === 'undefined' || slugOrId === 'null') return undefined;
  const cleanSlug = slugOrId.toLowerCase().trim();
  const targetSlug = PROPERTY_ID_ALIAS_MAP[cleanSlug] || cleanSlug;
  
  // 1. Direct match in DETAILED_PROPERTIES by target slug, clean slug, or id
  const found = DETAILED_PROPERTIES.find(
    p => p.slug.toLowerCase() === targetSlug || 
         p.slug.toLowerCase() === cleanSlug || 
         p.id.toLowerCase() === cleanSlug ||
         p.id.toLowerCase() === targetSlug
  );
  if (found) return found;

  // 2. Check general properties pool from propertyService and dynamically enrich
  const generic = propertyService.getPropertyBySlug(targetSlug) || propertyService.getPropertyBySlug(cleanSlug);
  if (generic) {
    const numericPrice = generic.price;
    const numericArea = generic.area || 1500;
    const numericSqft = Math.round(numericPrice / numericArea) || 6500;

    const enriched: DetailedProperty = {
      ...generic,
      carpetArea: Math.round(numericArea * 0.85),
      carpetAreaDisplay: `${Math.round(numericArea * 0.85).toLocaleString('en-IN')} ${generic.areaUnit || 'sq.ft'}`,
      pricePerSqft: generic.pricePerSqFt || `₹ ${numericSqft.toLocaleString('en-IN')} / sq.ft`,
      numericPricePerSqft: numericSqft,
      totalFloors: generic.totalFloors || 20,
      floorNumber: generic.floor || '8 of 20',
      ownership: 'Freehold',
      balconies: generic.bhk ? 2 : 1,
      waterSupply: '24/7 Municipal & Borewell Supply',
      powerBackup: '100% Full Generator Backup',
      featuresGrid: [
        { label: 'Property Type', value: String(generic.propertyType) },
        { label: 'Transaction', value: generic.listingType === 'rent' ? 'For Rent' : 'For Sale' },
        { label: 'Built-up Area', value: generic.areaDisplay },
        { label: 'Carpet Area', value: `${Math.round(numericArea * 0.85)} sq.ft` },
        { label: 'Furnishing', value: generic.furnishing || 'Semi-Furnished' },
        { label: 'Facing', value: generic.facing || 'North-East' },
        { label: 'Floor', value: generic.floor || '8th of 20' },
        { label: 'Age', value: generic.ageOfProperty || '1-5 Years' },
        { label: 'Ownership', value: 'Freehold' },
        { label: 'Availability', value: generic.status }
      ],
      floorPlans: [
        {
          id: 'fp-gen-1',
          name: `${generic.bhk || 'Standard'} Floor Plan Layout`,
          bhk: String(generic.bhk || 'Unit Plan'),
          builtUpArea: generic.areaDisplay,
          carpetArea: `${Math.round(numericArea * 0.85)} sq.ft`,
          image: FP_SVG_3BHK,
          bedrooms: generic.bhk ? Number(String(generic.bhk).replace(/\D/g, '')) || 3 : 2,
          bathrooms: generic.bathrooms || 2,
          balconies: 2,
          roomsDescription: ['Master Suite with Attached Bath', 'Living & Dining Hall', 'Modular Kitchen with Utility', 'Balcony Deck']
        }
      ],
      galleryCategories: [
        { category: 'All', images: generic.images.length > 0 ? generic.images : [IMG_LUXURY_APT_MAIN, IMG_INTERIOR_LIVING, IMG_EXTERIOR_TOWER] },
        { category: 'Living Room', images: [generic.images[1] || IMG_INTERIOR_LIVING] },
        { category: 'Exterior', images: [generic.images[0] || IMG_EXTERIOR_TOWER] }
      ],
      documents: [
        { id: 'doc-gen-1', title: 'Verified Property Title Deed', type: 'PDF', size: '2.2 MB', status: 'Verified', url: '#' },
        { id: 'doc-gen-2', title: 'Approved Layout Plan & Sanction Order', type: 'PDF', size: '3.5 MB', status: 'Available', url: '#' },
        { id: 'doc-gen-3', title: 'Occupancy Certificate & NOCs', type: 'PDF', size: '1.8 MB', status: 'Available', url: '#' }
      ],
      agent: {
        name: generic.builderName ? `${generic.builderName} Representative` : 'Rahul Sharma',
        role: 'Verified Property Consultant',
        agency: '99 HECTARES Prime Advisory',
        verified: true,
        rating: 4.8,
        reviewsCount: 96,
        activeListings: 64,
        responseTime: 'Response within 15 minutes',
        phone: '+91 98101 23456',
        whatsapp: '+919810123456',
        avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=256&q=80',
        experienceYears: 8
      },
      reviews: [
        {
          id: 'rev-gen-1',
          author: 'Arvind Swaminathan',
          rating: 5,
          date: '10 Feb 2026',
          title: 'Excellent location and layout design',
          comment: 'High quality construction with abundant natural light. The society has good maintenance and quiet environment.',
          helpfulCount: 8,
          verifiedResident: true
        }
      ],
      nearbyPlaces: [
        { category: 'Metro', name: `${generic.locality} Metro Station`, distance: '1.8 km', time: '5 mins' },
        { category: 'School', name: `Top International School, ${generic.city}`, distance: '2.2 km', time: '6 mins' },
        { category: 'Hospital', name: `Multi-Speciality Hospital, ${generic.city}`, distance: '2.8 km', time: '8 mins' },
        { category: 'Mall', name: `City Center Mall, ${generic.city}`, distance: '3.1 km', time: '9 mins' }
      ],
      priceInsight: {
        propertyPrice: generic.price,
        priceDisplay: generic.priceDisplay,
        pricePerSqFt: generic.pricePerSqFt || `₹ ${numericSqft.toLocaleString('en-IN')} / sq.ft`,
        numericPricePerSqFt: numericSqft,
        localityAverage: `₹ ${(numericSqft * 0.96).toFixed(0)} / sq.ft`,
        numericLocalityAverage: Math.round(numericSqft * 0.96),
        growth1Yr: '+8.2%',
        growth3Yr: '+25.4%',
        investmentScore: 89,
        trend: [
          { year: '2023', pricePerSqFt: Math.round(numericSqft * 0.8), localityAvg: Math.round(numericSqft * 0.77) },
          { year: '2024', pricePerSqFt: Math.round(numericSqft * 0.87), localityAvg: Math.round(numericSqft * 0.84) },
          { year: '2025', pricePerSqFt: Math.round(numericSqft * 0.94), localityAvg: Math.round(numericSqft * 0.91) },
          { year: '2026', pricePerSqFt: numericSqft, localityAvg: Math.round(numericSqft * 0.96) }
        ]
      }
    };
    return enriched;
  }

  // 3. Check INITIAL_PROPERTIES fallback (e.g. newly created user listings)
  const initProp = INITIAL_PROPERTIES.find(
    p => p.id.toLowerCase() === cleanSlug || (p.slug && p.slug.toLowerCase() === cleanSlug)
  );
  if (initProp) {
    const rawPrice = initProp.price || ((initProp.numericPriceLakhs || 100) * 100000);
    const parsedArea = parseInt(initProp.area.replace(/\D/g, ''), 10) || 1500;
    const calcPriceSqft = Math.round(rawPrice / parsedArea) || 6800;

    const synth: DetailedProperty = {
      id: initProp.id,
      slug: initProp.slug || initProp.id,
      title: initProp.title,
      description: initProp.description,
      propertyType: initProp.type as any,
      listingType: initProp.mode === 'Rent' ? 'rent' : initProp.mode === 'Commercial' ? 'commercial' : initProp.mode === 'Land' ? 'land' : 'sale',
      status: initProp.status,
      price: rawPrice,
      priceDisplay: initProp.priceDisplay,
      pricePerSqFt: `₹ ${calcPriceSqft.toLocaleString('en-IN')}/sq.ft`,
      numericPricePerSqft: calcPriceSqft,
      area: parsedArea,
      areaUnit: 'sq.ft',
      areaDisplay: initProp.area,
      carpetArea: Math.round(parsedArea * 0.85),
      carpetAreaDisplay: `${Math.round(parsedArea * 0.85)} sq.ft`,
      bhk: initProp.bhk,
      bathrooms: initProp.baths || 2,
      parking: initProp.parking || 1,
      location: initProp.location,
      locality: initProp.location.split(',')[0]?.trim() || initProp.city,
      city: initProp.city,
      state: 'India',
      coordinates: { lat: 28.4595, lng: 77.0266 },
      images: initProp.gallery && initProp.gallery.length > 0 ? initProp.gallery : [initProp.image],
      galleryCategories: [
        { category: 'All', images: initProp.gallery && initProp.gallery.length > 0 ? initProp.gallery : [initProp.image] }
      ],
      amenities: initProp.amenities || ['Parking', 'Power Backup', 'Security', 'Gated Community'],
      featuresGrid: [
        { label: 'Property Type', value: initProp.type },
        { label: 'Area', value: initProp.area },
        { label: 'Status', value: initProp.status },
        { label: 'City', value: initProp.city },
        { label: 'RERA Approved', value: initProp.reraApproved ? 'Yes' : 'Verified' }
      ],
      floorPlans: [
        {
          id: `fp-${initProp.id}`,
          name: `${initProp.bhk || initProp.type} Plan Layout`,
          bhk: initProp.bhk || 'Layout',
          builtUpArea: initProp.area,
          carpetArea: `${Math.round(parsedArea * 0.85)} sq.ft`,
          image: FP_SVG_3BHK,
          bedrooms: initProp.bhk ? Number(String(initProp.bhk).replace(/\D/g, '')) || 2 : 2,
          bathrooms: initProp.baths || 2,
          balconies: 1,
          roomsDescription: ['Master Bedroom', 'Living and Dining Area', 'Modular Kitchen', 'Balcony']
        }
      ],
      documents: [
        { id: `doc-${initProp.id}-1`, title: 'Verified Property Title Deed', type: 'PDF', size: '2.1 MB', status: 'Verified', url: '#' }
      ],
      agent: {
        name: initProp.builder ? `${initProp.builder} Advisory` : 'Pradeep Verma',
        role: 'Verified Property Consultant',
        agency: '99 HECTARES Prime Advisory',
        verified: true,
        rating: 4.8,
        reviewsCount: 65,
        activeListings: 32,
        responseTime: 'Within 15 minutes',
        phone: '+91 98101 23456',
        whatsapp: '+919810123456',
        avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=256&q=80',
        experienceYears: 7
      },
      reviews: [
        {
          id: `rev-${initProp.id}`,
          author: 'Rohit Khandelwal',
          rating: 5,
          date: '02 Feb 2026',
          title: 'Great community and modern layout',
          comment: 'Very well maintained and accessible location with peaceful surroundings.',
          helpfulCount: 6,
          verifiedResident: true
        }
      ],
      nearbyPlaces: [
        { category: 'Metro', name: `${initProp.city} Metro`, distance: '2.0 km', time: '6 mins' },
        { category: 'Hospital', name: `City Hospital, ${initProp.city}`, distance: '2.5 km', time: '8 mins' }
      ],
      priceInsight: {
        propertyPrice: rawPrice,
        priceDisplay: initProp.priceDisplay,
        pricePerSqFt: `₹ ${calcPriceSqft.toLocaleString('en-IN')}/sq.ft`,
        numericPricePerSqFt: calcPriceSqft,
        localityAverage: `₹ ${Math.round(calcPriceSqft * 0.95).toLocaleString('en-IN')}/sq.ft`,
        numericLocalityAverage: Math.round(calcPriceSqft * 0.95),
        growth1Yr: '+7.8%',
        growth3Yr: '+22.4%',
        investmentScore: 88,
        trend: [
          { year: '2026', pricePerSqFt: calcPriceSqft, localityAvg: Math.round(calcPriceSqft * 0.95) }
        ]
      },
      postedBy: 'Agent',
      verified: true,
      featured: initProp.featured ?? true,
      createdAt: '2026-03-01'
    };
    return synth;
  }

  return undefined;
}

// Helper: Get similar properties matching city, locality, price or BHK
export function getSimilarProperties(property: DetailedProperty, limit = 4): DetailedProperty[] {
  const all = [...DETAILED_PROPERTIES, ...propertyService.getAllProperties() as DetailedProperty[]];
  
  const filtered = all.filter(p => {
    if (p.id === property.id || p.slug === property.slug) return false;
    // Same city or same property type
    const sameCity = p.city?.toLowerCase() === property.city?.toLowerCase();
    const sameType = p.propertyType?.toLowerCase() === property.propertyType?.toLowerCase();
    const sameBhk = p.bhk === property.bhk;
    return sameCity || sameType || sameBhk;
  });

  // Remove duplicates by id
  const uniqueMap = new Map<string, DetailedProperty>();
  for (const item of filtered) {
    if (!uniqueMap.has(item.id)) {
      uniqueMap.set(item.id, item);
    }
  }

  const result = Array.from(uniqueMap.values());
  if (result.length >= limit) {
    return result.slice(0, limit);
  }

  // Fallback to top properties if needed
  const fallback = DETAILED_PROPERTIES.filter(p => p.id !== property.id);
  for (const f of fallback) {
    if (!uniqueMap.has(f.id)) {
      uniqueMap.set(f.id, f);
    }
  }

  return Array.from(uniqueMap.values()).slice(0, limit);
}
