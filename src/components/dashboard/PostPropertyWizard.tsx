import React, { useState } from 'react';
import { usePlatformStore } from '../../hooks/usePlatformStore';
import { LocationCascadeSelector } from '../common/LocationCascadeSelector';
import { 
  Building2, 
  Home, 
  LandPlot, 
  Briefcase, 
  Check, 
  ChevronRight, 
  ChevronLeft, 
  Upload, 
  Image as ImageIcon, 
  FileText, 
  CheckCircle2, 
  Sparkles,
  DollarSign,
  Layers,
  MapPin,
  ShieldCheck,
  Star,
  Trash2
} from 'lucide-react';
import { PropertyType, ListingType, AreaUnit, FurnishingStatus, DirectionFacing, ConstructionStatus } from '../../types/models';
import { propertiesService, tokenStorage } from '../../api';

interface PostPropertyWizardProps {
  onCancel: () => void;
  onSuccess: (slug: string) => void;
  onNavigateRoute: (route: string) => void;
}

export const PostPropertyWizard: React.FC<PostPropertyWizardProps> = ({
  onCancel,
  onSuccess,
  onNavigateRoute
}) => {
  const { state, store } = usePlatformStore();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Form State
  const [propertyType, setPropertyType] = useState<PropertyType>('apartment');
  const [listingType, setListingType] = useState<ListingType>('sell');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  
  // Pricing
  const [price, setPrice] = useState<string>('25000000');
  const [pricePerSqft, setPricePerSqft] = useState<string>('15000');
  const [maintenanceCharge, setMaintenanceCharge] = useState<string>('5000');
  const [securityDeposit, setSecurityDeposit] = useState<string>('');
  const [bookingAmount, setBookingAmount] = useState<string>('500000');
  const [isPriceNegotiable, setIsPriceNegotiable] = useState(true);

  // Area
  const [carpetArea, setCarpetArea] = useState<string>('1500');
  const [builtUpArea, setBuiltUpArea] = useState<string>('1750');
  const [superBuiltUpArea, setSuperBuiltUpArea] = useState<string>('1900');
  const [plotArea, setPlotArea] = useState<string>('');
  const [areaUnit, setAreaUnit] = useState<AreaUnit>('SQFT');

  // Specs & Configuration
  const [bedrooms, setBedrooms] = useState<number>(3);
  const [bathrooms, setBathrooms] = useState<number>(3);
  const [balconies, setBalconies] = useState<number>(2);
  const [floorNumber, setFloorNumber] = useState<number>(8);
  const [totalFloors, setTotalFloors] = useState<number>(20);
  const [furnishingStatus, setFurnishingStatus] = useState<FurnishingStatus>('semi-furnished');
  const [facing, setFacing] = useState<DirectionFacing>('East');
  const [parkingSpaces, setParkingSpaces] = useState<number>(2);
  const [propertyAge, setPropertyAge] = useState<number>(0);
  const [yearBuilt, setYearBuilt] = useState<number>(2024);
  const [constructionStatus, setConstructionStatus] = useState<ConstructionStatus>('ready_to_move');
  const [possessionDate, setPossessionDate] = useState('2024-12-31');

  // Location Cascade
  const [locationData, setLocationData] = useState({
    countryId: 1,
    stateId: 1,
    cityId: 1,
    localityId: 1,
    subLocalityId: undefined as number | undefined,
    countryName: 'India',
    stateName: 'Haryana',
    cityName: 'Gurugram',
    localityName: 'Golf Course Road (Sector 42/54)',
    subLocalityName: undefined as string | undefined,
  });
  const [address, setAddress] = useState('Apartment 802, Tower 3, Luxury Enclave');
  const [landmark, setLandmark] = useState('Opposite Central Metro Station');
  const [pincode, setPincode] = useState('122002');
  const [reraNumber, setReraNumber] = useState('HRERA-GGM-2024-9912');
  const [ownershipType, setOwnershipType] = useState('Freehold');

  // Specific Details (Conditional)
  // Residential
  const [servantRoom, setServantRoom] = useState(false);
  const [studyRoom, setStudyRoom] = useState(true);
  const [poojaRoom, setPoojaRoom] = useState(true);
  const [storeRoom, setStoreRoom] = useState(false);
  const [electricityAvailable, setElectricityAvailable] = useState(true);
  const [waterSupply, setWaterSupply] = useState<'Corporation' | 'Borewell' | 'Both'>('Both');
  const [gasPipeline, setGasPipeline] = useState(true);

  // Commercial
  const [commercialSubType, setCommercialSubType] = useState<'Office' | 'Retail Shop' | 'Showroom' | 'Warehouse'>('Office');
  const [washrooms, setWashrooms] = useState(2);
  const [conferenceRooms, setConferenceRooms] = useState(1);
  const [cabins, setCabins] = useState(3);
  const [pantry, setPantry] = useState(true);
  const [receptionArea, setReceptionArea] = useState(true);
  const [powerBackup, setPowerBackup] = useState(true);

  // Plot
  const [plotLength, setPlotLength] = useState<string>('60');
  const [plotWidth, setPlotWidth] = useState<string>('40');
  const [roadWidth, setRoadWidth] = useState<string>('12');
  const [boundaryWall, setBoundaryWall] = useState(true);
  const [cornerPlot, setCornerPlot] = useState(false);
  const [gatedCommunity, setGatedCommunity] = useState(true);

  // Amenities
  const [selectedAmenities, setSelectedAmenities] = useState<number[]>([1, 2, 3, 4, 7]);

  // Media
  const [images, setImages] = useState<string[]>([
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
    'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
  ]);
  const [primaryImageIndex, setPrimaryImageIndex] = useState(0);

  // Documents
  const [documents, setDocuments] = useState<Array<{ type: string; name: string; url: string }>>([
    { type: 'title_deed', name: 'Registry_Title_Deed_Copy.pdf', url: 'https://example.com/docs/registry.pdf' },
    { type: 'rera_certificate', name: 'RERA_Approval_Certificate.pdf', url: 'https://example.com/docs/rera.pdf' },
  ]);

  const [errors, setErrors] = useState<Record<string, string>>({});

  const STEPS = [
    { id: 1, name: 'Property Type' },
    { id: 2, name: 'Listing Type' },
    { id: 3, name: 'Basic Details' },
    { id: 4, name: 'Pricing' },
    { id: 5, name: 'Area & Space' },
    { id: 6, name: 'Configuration' },
    { id: 7, name: 'Location' },
    { id: 8, name: 'Property Specs' },
    { id: 9, name: 'Amenities' },
    { id: 10, name: 'Media Upload' },
    { id: 11, name: 'Documents' },
    { id: 12, name: 'Review & Preview' },
  ];

  const validateCurrentStep = (): boolean => {
    const err: Record<string, string> = {};

    if (currentStep === 3) {
      if (!title.trim() || title.length < 5) {
        err.title = 'Title must be at least 5 characters';
      }
      if (title.length > 300) {
        err.title = 'Title cannot exceed 300 characters';
      }
    } else if (currentStep === 4) {
      const numPrice = Number(price);
      if (!numPrice || numPrice <= 0) {
        err.price = 'Price must be greater than 0';
      }
    } else if (currentStep === 7) {
      if (!address.trim()) {
        err.address = 'Street address / society name is required';
      }
    }

    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleNext = () => {
    if (validateCurrentStep()) {
      setCurrentStep((prev) => Math.min(prev + 1, 12));
    }
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    let createdBackendId: number | undefined = undefined;

    if (tokenStorage.getAccess()) {
      try {
        const payload: any = {
          title: title || `${propertyType.toUpperCase()} in ${locationData.localityName || 'Gurugram'}`,
          description: description || undefined,
          property_type: propertyType,
          listing_type: listingType.toUpperCase() === 'RENT' ? 'RENT' : 'SALE',
          price: Number(price) || 10000000,
          price_per_sqft: Number(pricePerSqft) || undefined,
          maintenance_charge: Number(maintenanceCharge) || undefined,
          security_deposit: Number(securityDeposit) || undefined,
          booking_amount: Number(bookingAmount) || undefined,
          is_price_negotiable: isPriceNegotiable,
          carpet_area: Number(carpetArea) || undefined,
          built_up_area: Number(builtUpArea) || undefined,
          super_built_up_area: Number(superBuiltUpArea) || undefined,
          plot_area: Number(plotArea) || undefined,
          area_unit: areaUnit || 'SQFT',
          bedrooms: bedrooms || undefined,
          bathrooms: bathrooms || undefined,
          balconies: balconies || undefined,
          floor_number: floorNumber || undefined,
          total_floors: totalFloors || undefined,
          furnishing_status: furnishingStatus || undefined,
          facing: facing || undefined,
          parking_spaces: parkingSpaces || undefined,
          property_age: propertyAge || undefined,
          year_built: yearBuilt || undefined,
          construction_status: constructionStatus || undefined,
          possession_date: possessionDate || undefined,
          country_id: locationData.countryId || undefined,
          state_id: locationData.stateId || undefined,
          city_id: locationData.cityId || undefined,
          locality_id: locationData.localityId || undefined,
          sub_locality_id: locationData.subLocalityId || undefined,
          address: address || undefined,
          landmark: landmark || undefined,
          pincode: pincode || undefined,
          rera_number: reraNumber || undefined,
          ownership_type: ownershipType || undefined,
        };

        const res = await propertiesService.create(payload);
        if (res?.data?.id) {
          createdBackendId = res.data.id;
          if (selectedAmenities.length > 0) {
            propertiesService.setAmenities(res.data.id, { amenity_ids: selectedAmenities }).catch(() => {});
          }
          if (images.length > 0) {
            images.forEach((imgUrl, i) => {
              propertiesService.addMedia(res.data.id, {
                media_type: 'IMAGE',
                url: imgUrl,
                is_primary: i === primaryImageIndex,
                sort_order: i,
              }).catch(() => {});
            });
          }
        }
      } catch (err) {
        console.error('Failed to post property to backend API:', err);
      }
    }

    const newProperty = store.addProperty({
      id: createdBackendId,
      title: title || `${propertyType.toUpperCase()} in ${locationData.localityName || 'Gurugram'}`,
      description,
      property_type: propertyType,
      listing_type: listingType,
      price: Number(price) || 10000000,
      price_per_sqft: Number(pricePerSqft) || undefined,
      maintenance_charge: Number(maintenanceCharge) || undefined,
      security_deposit: Number(securityDeposit) || undefined,
      booking_amount: Number(bookingAmount) || undefined,
      is_price_negotiable: isPriceNegotiable,
      carpet_area: Number(carpetArea) || undefined,
      built_up_area: Number(builtUpArea) || undefined,
      super_built_up_area: Number(superBuiltUpArea) || undefined,
      plot_area: Number(plotArea) || undefined,
      area_unit: areaUnit,
      bedrooms,
      bathrooms,
      balconies,
      floor_number: floorNumber,
      total_floors: totalFloors,
      furnishing_status: furnishingStatus,
      facing,
      parking_spaces: parkingSpaces,
      property_age: propertyAge,
      year_built: yearBuilt,
      construction_status: constructionStatus,
      possession_date: possessionDate,
      country_id: locationData.countryId,
      state_id: locationData.stateId,
      city_id: locationData.cityId,
      locality_id: locationData.localityId,
      sub_locality_id: locationData.subLocalityId,
      city_name: locationData.cityName || 'Gurugram',
      locality_name: locationData.localityName || 'Golf Course Road',
      sub_locality_name: locationData.subLocalityName,
      address,
      landmark,
      pincode,
      rera_number: reraNumber,
      ownership_type: ownershipType,
      amenity_ids: selectedAmenities,
      cover_image: images[primaryImageIndex] || images[0],
      gallery_images: images,
      residential_details: ['apartment', 'villa', 'house'].includes(propertyType)
        ? {
            servant_room: servantRoom,
            study_room: studyRoom,
            pooja_room: poojaRoom,
            store_room: storeRoom,
            electricity_available: electricityAvailable,
            water_supply: waterSupply,
            gas_pipeline: gasPipeline,
          }
        : undefined,
      commercial_details: propertyType === 'commercial'
        ? {
            commercial_sub_type: commercialSubType,
            washrooms,
            conference_rooms: conferenceRooms,
            cabins,
            pantry,
            reception_area: receptionArea,
            power_backup: powerBackup,
          }
        : undefined,
      plot_details: propertyType === 'plot'
        ? {
            plot_length: Number(plotLength) || 50,
            plot_width: Number(plotWidth) || 30,
            road_width: Number(roadWidth) || 12,
            boundary_wall: boundaryWall,
            corner_plot: cornerPlot,
            gated_community: gatedCommunity,
          }
        : undefined,
    });

    setIsSubmitting(false);
    setSubmitSuccess(true);
  };

  if (submitSuccess) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-8 sm:p-12 text-center max-w-2xl mx-auto shadow-sm">
        <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Listing Submitted for Verification!</h2>
        <p className="text-slate-600 text-sm leading-relaxed mb-6">
          Your property listing has been successfully saved with status <span className="font-semibold text-amber-600">Pending Review</span>. 
          Our moderation team will audit the RERA registration and documentation details shortly.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={() => onNavigateRoute('/dashboard/properties')}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm transition"
          >
            View My Properties
          </button>
          <button
            onClick={() => {
              setSubmitSuccess(false);
              setCurrentStep(1);
            }}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium text-sm transition"
          >
            List Another Property
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
      {/* Wizard Header & Steps Progress */}
      <div className="p-6 bg-slate-50/70 border-b border-slate-200">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-blue-600" />
              <span>Post New Property Listing</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Step {currentStep} of 12 — {STEPS[currentStep - 1]?.name}
            </p>
          </div>
          <button
            onClick={onCancel}
            className="text-xs font-medium text-slate-500 hover:text-slate-800 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-white transition"
          >
            Cancel & Exit
          </button>
        </div>

        {/* Progress Tracker Bar */}
        <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
          <div
            className="bg-blue-600 h-full transition-all duration-300 rounded-full"
            style={{ width: `${(currentStep / 12) * 100}%` }}
          />
        </div>

        {/* Step Chips (Scrollable on mobile) */}
        <div className="flex items-center gap-2 mt-4 overflow-x-auto pb-1 text-xs no-scrollbar">
          {STEPS.map((s) => {
            const isDone = s.id < currentStep;
            const isCurrent = s.id === currentStep;
            return (
              <button
                key={s.id}
                onClick={() => s.id < currentStep && setCurrentStep(s.id)}
                disabled={s.id > currentStep}
                className={`whitespace-nowrap px-3 py-1 rounded-full text-[11px] font-medium transition flex items-center gap-1.5 ${
                  isCurrent
                    ? 'bg-blue-600 text-white shadow-xs'
                    : isDone
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-slate-100 text-slate-400'
                }`}
              >
                {isDone ? <Check className="w-3 h-3" /> : <span>{s.id}</span>}
                <span>{s.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Wizard Body Form */}
      <div className="p-6 sm:p-8">
        {/* STEP 1: PROPERTY TYPE */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Select Property Classification</h3>
              <p className="text-xs text-slate-500 mt-1">
                Choose the exact category. This determines the configuration specifications and legal compliance checks.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {[
                { type: 'apartment', label: 'Apartment / Flat', icon: Building2, desc: 'High-rise, condominium or gated flat' },
                { type: 'villa', label: 'Independent Villa', icon: Home, desc: 'Bespoke bungalow or luxury villa' },
                { type: 'plot', label: 'Plot / Land', icon: LandPlot, desc: 'Residential plot or commercial parcel' },
                { type: 'house', label: 'Independent House', icon: Home, desc: 'Freehold independent house or kothi' },
                { type: 'commercial', label: 'Commercial Space', icon: Briefcase, desc: 'Office, retail shop, showroom' },
                { type: 'project', label: 'Township Project', icon: Layers, desc: 'Integrated project / tower phase' },
              ].map((item) => {
                const Icon = item.icon;
                const isSelected = propertyType === item.type;
                return (
                  <button
                    key={item.type}
                    type="button"
                    onClick={() => setPropertyType(item.type as PropertyType)}
                    className={`p-4 rounded-xl text-left border transition flex flex-col justify-between ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/50 ring-2 ring-blue-500/20'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className={`p-2.5 rounded-lg w-fit mb-3 ${isSelected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">{item.label}</p>
                      <p className="text-xs text-slate-500 mt-1">{item.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 2: LISTING TYPE */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Choose Listing Transaction Type</h3>
              <p className="text-xs text-slate-500 mt-1">Specify whether you are offering this property for sale, rent, or long-term lease.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { type: 'sell', label: 'For Sale', desc: 'Outright ownership transfer with stamp duty & registration' },
                { type: 'rent', label: 'For Rent', desc: 'Monthly tenancy agreement with security deposit' },
                { type: 'lease', label: 'For Lease', desc: 'Long-term corporate or commercial lease terms' },
              ].map((item) => (
                <button
                  key={item.type}
                  type="button"
                  onClick={() => setListingType(item.type as ListingType)}
                  className={`p-5 rounded-xl text-left border transition ${
                    listingType === item.type
                      ? 'border-blue-600 bg-blue-50/50 ring-2 ring-blue-500/20'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <p className="text-sm font-bold text-slate-900">{item.label}</p>
                  <p className="text-xs text-slate-500 mt-1">{item.desc}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 3: BASIC DETAILS */}
        {currentStep === 3 && (
          <div className="space-y-5">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Basic Details & Headline</h3>
              <p className="text-xs text-slate-500 mt-1">Provide an eye-catching title and compelling description of the property.</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Property Title / Headline <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Luxury 4 BHK Golf Course Road Penthouse with Sunset Deck"
                className="w-full text-sm border border-slate-300 rounded-lg p-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {errors.title && <p className="text-xs text-rose-600 mt-1">{errors.title}</p>}
              <p className="text-[11px] text-slate-400 mt-1">5 to 300 characters. Be descriptive and professional.</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={5}
                placeholder="Detail the layout, architectural finishes, view orientation, society perks, and neighborhood connectivity..."
                className="w-full text-sm border border-slate-300 rounded-lg p-3 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        )}

        {/* STEP 4: PRICING */}
        {currentStep === 4 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Pricing & Financials</h3>
              <p className="text-xs text-slate-500 mt-1">Enter financial terms in INR (₹). For rentals, enter monthly rent.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {listingType === 'rent' ? 'Monthly Rent (₹)' : 'Expected Total Price (₹)'} <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-slate-400 text-sm">₹</span>
                  <input
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full text-sm border border-slate-300 rounded-lg pl-7 pr-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                {errors.price && <p className="text-xs text-rose-600 mt-1">{errors.price}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Price per Sq. Ft. (Optional)</label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-slate-400 text-sm">₹</span>
                  <input
                    type="number"
                    value={pricePerSqft}
                    onChange={(e) => setPricePerSqft(e.target.value)}
                    className="w-full text-sm border border-slate-300 rounded-lg pl-7 pr-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Monthly Maintenance Charge (₹)</label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-slate-400 text-sm">₹</span>
                  <input
                    type="number"
                    value={maintenanceCharge}
                    onChange={(e) => setMaintenanceCharge(e.target.value)}
                    className="w-full text-sm border border-slate-300 rounded-lg pl-7 pr-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {listingType === 'rent' ? 'Security Deposit (₹)' : 'Booking / Token Amount (₹)'}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-slate-400 text-sm">₹</span>
                  <input
                    type="number"
                    value={listingType === 'rent' ? securityDeposit : bookingAmount}
                    onChange={(e) => listingType === 'rent' ? setSecurityDeposit(e.target.value) : setBookingAmount(e.target.value)}
                    className="w-full text-sm border border-slate-300 rounded-lg pl-7 pr-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <input
                type="checkbox"
                id="isNegotiable"
                checked={isPriceNegotiable}
                onChange={(e) => setIsPriceNegotiable(e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded border-slate-300"
              />
              <label htmlFor="isNegotiable" className="text-xs text-slate-700 font-medium">
                Price is negotiable upon discussion with verified buyers
              </label>
            </div>
          </div>
        )}

        {/* STEP 5: AREA & SPACE */}
        {currentStep === 5 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Area & Space Dimensions</h3>
              <p className="text-xs text-slate-500 mt-1">Specify carpet, built-up, or plot dimensions.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Area Measurement Unit</label>
                <select
                  value={areaUnit}
                  onChange={(e) => setAreaUnit(e.target.value as AreaUnit)}
                  className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="SQFT">Square Feet (Sq. Ft.)</option>
                  <option value="SQYD">Square Yards (Sq. Yd.)</option>
                  <option value="SQM">Square Meters (Sq. M.)</option>
                  <option value="ACRES">Acres</option>
                  <option value="HECTARE">Hectares</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Carpet Area ({areaUnit})</label>
                <input
                  type="number"
                  value={carpetArea}
                  onChange={(e) => setCarpetArea(e.target.value)}
                  placeholder="Usable net floor area"
                  className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Built-up Area ({areaUnit})</label>
                <input
                  type="number"
                  value={builtUpArea}
                  onChange={(e) => setBuiltUpArea(e.target.value)}
                  placeholder="Carpet + wall thickness"
                  className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Super Built-up Area ({areaUnit})</label>
                <input
                  type="number"
                  value={superBuiltUpArea}
                  onChange={(e) => setSuperBuiltUpArea(e.target.value)}
                  placeholder="Built-up + common lobbies & stairs"
                  className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 6: CONFIGURATION */}
        {currentStep === 6 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Configuration & Specs</h3>
              <p className="text-xs text-slate-500 mt-1">Furnishing, floor number, orientation, and delivery timing.</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Bedrooms (BHK)</label>
                <input
                  type="number"
                  value={bedrooms}
                  onChange={(e) => setBedrooms(Number(e.target.value))}
                  className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Bathrooms</label>
                <input
                  type="number"
                  value={bathrooms}
                  onChange={(e) => setBathrooms(Number(e.target.value))}
                  className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Balconies</label>
                <input
                  type="number"
                  value={balconies}
                  onChange={(e) => setBalconies(Number(e.target.value))}
                  className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Floor Number</label>
                <input
                  type="number"
                  value={floorNumber}
                  onChange={(e) => setFloorNumber(Number(e.target.value))}
                  className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Total Tower Floors</label>
                <input
                  type="number"
                  value={totalFloors}
                  onChange={(e) => setTotalFloors(Number(e.target.value))}
                  className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Furnishing Status</label>
                <select
                  value={furnishingStatus}
                  onChange={(e) => setFurnishingStatus(e.target.value as FurnishingStatus)}
                  className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="unfurnished">Unfurnished</option>
                  <option value="semi-furnished">Semi-Furnished</option>
                  <option value="fully-furnished">Fully Furnished</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Facing / Vastu</label>
                <select
                  value={facing}
                  onChange={(e) => setFacing(e.target.value as DirectionFacing)}
                  className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="North">North</option>
                  <option value="South">South</option>
                  <option value="East">East</option>
                  <option value="West">West</option>
                  <option value="North-East">North-East</option>
                  <option value="North-West">North-West</option>
                  <option value="South-East">South-East</option>
                  <option value="South-West">South-West</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Reserved Car Parking</label>
                <input
                  type="number"
                  value={parkingSpaces}
                  onChange={(e) => setParkingSpaces(Number(e.target.value))}
                  className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Construction Status</label>
                <select
                  value={constructionStatus}
                  onChange={(e) => setConstructionStatus(e.target.value as ConstructionStatus)}
                  className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="ready_to_move">Ready to Move</option>
                  <option value="under_construction">Under Construction</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* STEP 7: LOCATION CASCADE */}
        {currentStep === 7 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Geographic Location</h3>
              <p className="text-xs text-slate-500 mt-1">Dependent cascade from Country down to specific pocket or sector.</p>
            </div>

            <LocationCascadeSelector
              countryId={locationData.countryId}
              stateId={locationData.stateId}
              cityId={locationData.cityId}
              localityId={locationData.localityId}
              subLocalityId={locationData.subLocalityId}
              onChange={(loc) => setLocationData((prev) => ({ ...prev, ...loc }))}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Street Address / Tower & Society Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                {errors.address && <p className="text-xs text-rose-600 mt-1">{errors.address}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Prominent Landmark</label>
                <input
                  type="text"
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Postal Pincode</label>
                <input
                  type="text"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">RERA Registration ID</label>
                <input
                  type="text"
                  value={reraNumber}
                  onChange={(e) => setReraNumber(e.target.value)}
                  placeholder="e.g., HRERA-GGM-1422-2021"
                  className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Ownership Title Type</label>
                <select
                  value={ownershipType}
                  onChange={(e) => setOwnershipType(e.target.value)}
                  className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Freehold">Freehold</option>
                  <option value="Leasehold">Leasehold</option>
                  <option value="Power of Attorney">Power of Attorney</option>
                  <option value="Co-operative Society">Co-operative Society</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* STEP 8: PROPERTY-SPECIFIC CONDITIONAL DETAILS (CRITICAL) */}
        {currentStep === 8 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                {['apartment', 'villa', 'house'].includes(propertyType) && 'Residential Details'}
                {propertyType === 'commercial' && 'Commercial Workspace Details'}
                {propertyType === 'plot' && 'Plot & Land Parcel Details'}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Field layout automatically adapted for <span className="font-semibold text-blue-600">{propertyType.toUpperCase()}</span>.
              </p>
            </div>

            {/* RESIDENTIAL CONDITIONAL FIELDS */}
            {['apartment', 'villa', 'house'].includes(propertyType) && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: 'Servant Room', checked: servantRoom, set: setServantRoom },
                    { label: 'Study / Home Office', checked: studyRoom, set: setStudyRoom },
                    { label: 'Pooja Room', checked: poojaRoom, set: setPoojaRoom },
                    { label: 'Store Room', checked: storeRoom, set: setStoreRoom },
                    { label: 'Piped Gas Pipeline', checked: gasPipeline, set: setGasPipeline },
                    { label: 'Electricity Available', checked: electricityAvailable, set: setElectricityAvailable },
                  ].map((chk, i) => (
                    <label key={i} className="flex items-center gap-2 p-3 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={chk.checked}
                        onChange={(e) => chk.set(e.target.checked)}
                        className="w-4 h-4 text-blue-600 rounded border-slate-300"
                      />
                      <span className="text-xs font-medium text-slate-800">{chk.label}</span>
                    </label>
                  ))}
                </div>

                <div className="max-w-xs mt-3">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Water Supply Type</label>
                  <select
                    value={waterSupply}
                    onChange={(e) => setWaterSupply(e.target.value as any)}
                    className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Corporation">Municipal Corporation</option>
                    <option value="Borewell">Borewell Water</option>
                    <option value="Both">Both (24/7 Dual Source)</option>
                  </select>
                </div>
              </div>
            )}

            {/* COMMERCIAL CONDITIONAL FIELDS */}
            {propertyType === 'commercial' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Commercial Sub-Type</label>
                    <select
                      value={commercialSubType}
                      onChange={(e) => setCommercialSubType(e.target.value as any)}
                      className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="Office">Corporate Office</option>
                      <option value="Retail Shop">Retail Shop</option>
                      <option value="Showroom">Commercial Showroom</option>
                      <option value="Warehouse">Warehouse / Godown</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Washrooms Count</label>
                    <input
                      type="number"
                      value={washrooms}
                      onChange={(e) => setWashrooms(Number(e.target.value))}
                      className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Conference / Board Rooms</label>
                    <input
                      type="number"
                      value={conferenceRooms}
                      onChange={(e) => setConferenceRooms(Number(e.target.value))}
                      className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                  {[
                    { label: 'Dry/Wet Pantry', checked: pantry, set: setPantry },
                    { label: 'Reception Lounge', checked: receptionArea, set: setReceptionArea },
                    { label: '100% DG Power Backup', checked: powerBackup, set: setPowerBackup },
                  ].map((chk, i) => (
                    <label key={i} className="flex items-center gap-2 p-3 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={chk.checked}
                        onChange={(e) => chk.set(e.target.checked)}
                        className="w-4 h-4 text-blue-600 rounded border-slate-300"
                      />
                      <span className="text-xs font-medium text-slate-800">{chk.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* PLOT CONDITIONAL FIELDS */}
            {propertyType === 'plot' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Plot Length (Ft)</label>
                    <input
                      type="number"
                      value={plotLength}
                      onChange={(e) => setPlotLength(e.target.value)}
                      className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Plot Width / Frontage (Ft)</label>
                    <input
                      type="number"
                      value={plotWidth}
                      onChange={(e) => setPlotWidth(e.target.value)}
                      className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Facing Road Width (Meters)</label>
                    <input
                      type="number"
                      value={roadWidth}
                      onChange={(e) => setRoadWidth(e.target.value)}
                      className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  {[
                    { label: 'Boundary Wall Constructed', checked: boundaryWall, set: setBoundaryWall },
                    { label: 'Corner Plot (Two Open Sides)', checked: cornerPlot, set: setCornerPlot },
                    { label: 'Located in Gated Layout', checked: gatedCommunity, set: setGatedCommunity },
                  ].map((chk, i) => (
                    <label key={i} className="flex items-center gap-2 p-3 rounded-lg border border-slate-200 hover:bg-slate-50 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={chk.checked}
                        onChange={(e) => chk.set(e.target.checked)}
                        className="w-4 h-4 text-blue-600 rounded border-slate-300"
                      />
                      <span className="text-xs font-medium text-slate-800">{chk.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* STEP 9: AMENITIES */}
        {currentStep === 9 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Select Project Amenities</h3>
              <p className="text-xs text-slate-500 mt-1">Highlight club, safety, lifestyle, and green architecture features.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {state.amenities.map((amenity) => {
                const isChecked = selectedAmenities.includes(amenity.id);
                return (
                  <button
                    key={amenity.id}
                    type="button"
                    onClick={() => {
                      setSelectedAmenities((prev) =>
                        isChecked ? prev.filter((id) => id !== amenity.id) : [...prev, amenity.id]
                      );
                    }}
                    className={`p-3 rounded-xl border text-left flex items-center justify-between transition ${
                      isChecked
                        ? 'border-blue-600 bg-blue-50/60 text-blue-900'
                        : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Sparkles className={`w-4 h-4 ${isChecked ? 'text-blue-600' : 'text-slate-400'}`} />
                      <div>
                        <p className="text-xs font-semibold">{amenity.name}</p>
                        <p className="text-[10px] text-slate-400">{amenity.category}</p>
                      </div>
                    </div>
                    <div
                      className={`w-4 h-4 rounded flex items-center justify-center border ${
                        isChecked ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-300'
                      }`}
                    >
                      {isChecked && <Check className="w-3 h-3" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 10: MEDIA UPLOAD */}
        {currentStep === 10 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Media Upload & Primary Hero Image</h3>
              <p className="text-xs text-slate-500 mt-1">Upload high-resolution photography. Click 'Set as Primary' to mark cover image.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {images.map((img, idx) => (
                <div key={idx} className="relative rounded-xl border border-slate-200 overflow-hidden group">
                  <img src={img} alt={`Upload ${idx + 1}`} className="w-full h-40 object-cover" />
                  <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2 p-2">
                    <button
                      type="button"
                      onClick={() => setPrimaryImageIndex(idx)}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium ${
                        primaryImageIndex === idx ? 'bg-amber-400 text-slate-900' : 'bg-white text-slate-800'
                      }`}
                    >
                      {primaryImageIndex === idx ? 'Primary Cover' : 'Set as Primary'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                      className="p-1 rounded-md bg-rose-600 text-white hover:bg-rose-700"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {primaryImageIndex === idx && (
                    <div className="absolute top-2 left-2 bg-amber-400 text-slate-900 font-bold text-[10px] px-2 py-0.5 rounded shadow-xs flex items-center gap-1">
                      <Star className="w-3 h-3 fill-slate-900" />
                      <span>HERO COVER</span>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="p-8 border-2 border-dashed border-slate-300 rounded-2xl text-center bg-slate-50/50 hover:bg-slate-50 transition cursor-pointer">
              <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-800">Click to upload photos or drag & drop</p>
              <p className="text-xs text-slate-400 mt-1">PNG, JPG, WEBP up to 15MB each. High resolution recommended.</p>
            </div>
          </div>
        )}

        {/* STEP 11: DOCUMENTS */}
        {currentStep === 11 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Legal Documents & Compliance</h3>
              <p className="text-xs text-slate-500 mt-1">Upload title deed, RERA certification, or tax clearance documents for verified listing status.</p>
            </div>

            <div className="space-y-3">
              {documents.map((doc, idx) => (
                <div key={idx} className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 bg-slate-50/50">
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-blue-600" />
                    <div>
                      <p className="text-xs font-semibold text-slate-900">{doc.name}</p>
                      <p className="text-[11px] text-slate-400 capitalize">{doc.type.replace('_', ' ')}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDocuments((prev) => prev.filter((_, i) => i !== idx))}
                    className="text-slate-400 hover:text-rose-600 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="p-6 border-2 border-dashed border-slate-300 rounded-xl text-center bg-slate-50/50">
              <Upload className="w-6 h-6 text-slate-400 mx-auto mb-1" />
              <p className="text-xs font-medium text-slate-700">Attach Official RERA / Title Clearance PDF</p>
            </div>
          </div>
        )}

        {/* STEP 12: REVIEW & PREVIEW */}
        {currentStep === 12 && (
          <div className="space-y-6">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Review Listing Summary</h3>
              <p className="text-xs text-slate-500 mt-1">Verify all specifications before submitting to platform moderation.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-1 rounded-xl overflow-hidden border border-slate-200">
                <img src={images[primaryImageIndex] || images[0]} alt="Hero preview" className="w-full h-48 object-cover" />
                <div className="p-4 bg-slate-50">
                  <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wider">{propertyType} · {listingType}</span>
                  <h4 className="text-sm font-bold text-slate-900 mt-1 line-clamp-2">{title || 'Luxury Property'}</h4>
                  <p className="text-base font-extrabold text-slate-900 mt-2">₹{(Number(price) / 10000000).toFixed(2)} Cr</p>
                </div>
              </div>

              <div className="md:col-span-2 space-y-4 text-xs text-slate-600">
                <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div>
                    <span className="text-slate-400">Location:</span>
                    <p className="font-semibold text-slate-900">{locationData.localityName}, {locationData.cityName}</p>
                  </div>
                  <div>
                    <span className="text-slate-400">Carpet Area:</span>
                    <p className="font-semibold text-slate-900">{carpetArea} {areaUnit}</p>
                  </div>
                  <div>
                    <span className="text-slate-400">Configuration:</span>
                    <p className="font-semibold text-slate-900">{bedrooms} BHK · {bathrooms} Baths</p>
                  </div>
                  <div>
                    <span className="text-slate-400">RERA Number:</span>
                    <p className="font-semibold text-slate-900">{reraNumber || 'Not specified'}</p>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 text-amber-900">
                  <p className="font-semibold flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-amber-700" />
                    <span>Submission Notice</span>
                  </p>
                  <p className="text-[11px] text-amber-800 mt-1 leading-relaxed">
                    Upon clicking Submit, this property will enter the Admin Verification Queue under status 
                    <strong> PENDING_VERIFICATION</strong>. It will be published publicly once title credentials are verified.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Wizard Footer Navigation */}
      <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
        <button
          type="button"
          onClick={handleBack}
          disabled={currentStep === 1}
          className={`px-4 py-2 text-xs font-medium rounded-lg flex items-center gap-1.5 transition ${
            currentStep === 1
              ? 'opacity-40 cursor-not-allowed text-slate-400'
              : 'text-slate-700 hover:bg-slate-200'
          }`}
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        {currentStep < 12 ? (
          <button
            type="button"
            onClick={handleNext}
            className="px-5 py-2 text-xs font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-xs flex items-center gap-1.5 transition"
          >
            <span>Next Step</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="px-6 py-2.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs flex items-center gap-1.5 transition"
          >
            {isSubmitting ? (
              <span>Submitting to Admin Queue...</span>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Submit Property Listing</span>
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
};
