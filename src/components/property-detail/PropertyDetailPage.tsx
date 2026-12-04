import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  ChevronRight,
  Home,
  Search,
  AlertCircle,
  ArrowLeft,
  PhoneCall,
  Calendar,
  Share2,
  Check,
  Sparkles,
  Building2,
  MapPin,
  Lock,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { DetailedProperty, MarketplaceProperty } from '../../types/marketplace';
import { propertiesService, ApiError } from '../../api';
import { mapPropertyDetailToDetailed, mapPropertyResponseToMarketplace } from '../../utils/propertyAdapter';
import { useOfficialInquiryContact } from '../../utils/officialContact';

// Sub-components
import { PropertyHeroGallery } from './PropertyHeroGallery';
import { PropertySummary } from './PropertySummary';
import { PropertyHighlights } from './PropertyHighlights';
import { AboutProperty } from './AboutProperty';
import { PropertyFeatures } from './PropertyFeatures';
import { AmenityGrid } from './AmenityGrid';
import { FloorPlanViewer } from './FloorPlanViewer';
import { PropertyGallery } from './PropertyGallery';
import { Property360Viewer } from './Property360Viewer';
import { LocationSection } from './LocationSection';
import { PriceInsight } from './PriceInsight';
import { PropertyDocuments } from './PropertyDocuments';
import { AgentCard } from './AgentCard';
import { EnquiryForm } from './EnquiryForm';
import { ScheduleVisitModal } from './ScheduleVisitModal';
import { ContactAgentModal } from '../marketplace/ContactAgentModal';
import { PropertyReviews } from './PropertyReviews';
import { SimilarProperties } from './SimilarProperties';
import { RecentlyViewedProperties } from './RecentlyViewedProperties';
import { StickyContactBar } from './StickyContactBar';
import { PropertyDetailSkeleton } from './PropertyDetailSkeleton';
import { AppErrorState } from '../common/AppErrorState';

interface PropertyDetailPageProps {
  slug: string | null;
  savedPropertyIds: string[];
  onToggleSaveProperty: (property: MarketplaceProperty) => void;
  onNavigateHome: () => void;
  onNavigateRoute: (path: string, params?: Record<string, string>) => void;
  onOpenEmiCalculator?: () => void;
  onQuickViewProperty?: (property: MarketplaceProperty) => void;
}

export const PropertyDetailPage: React.FC<PropertyDetailPageProps> = ({
  slug,
  savedPropertyIds,
  onToggleSaveProperty,
  onNavigateHome,
  onNavigateRoute,
  onOpenEmiCalculator,
  onQuickViewProperty,
}) => {
  const [loading, setLoading] = useState(true);
  const [property, setProperty] = useState<DetailedProperty | null>(null);
  const [similarProps, setSimilarProps] = useState<MarketplaceProperty[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loadErrorStatus, setLoadErrorStatus] = useState<number | null>(null);
  const [isScheduleVisitOpen, setIsScheduleVisitOpen] = useState(false);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [compareIds, setCompareIds] = useState<Set<string>>(new Set());
  const [recentlyViewed, setRecentlyViewed] = useState<MarketplaceProperty[]>([]);
  const [copiedShare, setCopiedShare] = useState(false);

  const enquiryRef = useRef<HTMLDivElement>(null);
  const savedIdsSet = useMemo(() => new Set(savedPropertyIds), [savedPropertyIds]);
  const {
    phone: officialPhone,
    isReady: officialContactReady,
    openCall,
    openWhatsApp,
  } = useOfficialInquiryContact();

  // Load Property based on slug or id
  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setLoadError(null);
    setLoadErrorStatus(null);
    window.scrollTo({ top: 0, behavior: 'instant' });

    if (!slug) {
      setProperty(null);
      setLoading(false);
      return;
    }

    async function fetchProperty() {
      try {
        const res = await propertiesService.get(slug as string);
        if (isMounted && res && res.data) {
          const detailed = mapPropertyDetailToDetailed(res.data);
          setProperty(detailed);
          setLoading(false);

          // Load similar properties from backend
          propertiesService
            .list({
              property_type: res.data.property_type,
              page: 1,
              page_size: 5,
            })
            .then((simRes) => {
              if (isMounted && simRes?.data) {
                const mapped = simRes.data
                  .filter((p) => String(p.id) !== detailed.id)
                  .slice(0, 4)
                  .map(mapPropertyResponseToMarketplace);
                setSimilarProps(mapped);
              }
            })
            .catch(() => {});
          return;
        }
      } catch (err) {
        if (isMounted) {
          if (err instanceof ApiError && err.status !== 404) {
            setLoadError(err.message);
            setLoadErrorStatus(err.status);
          } else {
            setLoadError(null);
            setLoadErrorStatus(null);
          }
          setProperty(null);
          setLoading(false);
        }
        return;
      }

      if (isMounted) {
        setProperty(null);
        setLoading(false);
      }
    }

    fetchProperty();

    return () => {
      isMounted = false;
    };
  }, [slug]);

  // Track and load Recently Viewed properties from backend
  useEffect(() => {
    if (!property) return;
    let active = true;

    try {
      const storageKey = '99h_recent_slugs';
      const raw = localStorage.getItem(storageKey);
      let list: string[] = raw ? JSON.parse(raw) : [];

      // Filter out current slug and prepend to front
      list = [property.slug, ...list.filter((s) => s !== property.slug)].slice(0, 8);
      localStorage.setItem(storageKey, JSON.stringify(list));

      const otherSlugs = list.filter((s) => s !== property.slug).slice(0, 4);
      if (otherSlugs.length > 0) {
        Promise.all(otherSlugs.map((s) => propertiesService.get(s).catch(() => null))).then((results) => {
          if (!active) return;
          const resolved = results
            .filter((r): r is NonNullable<typeof r> => Boolean(r && r.data))
            .map((r) => mapPropertyResponseToMarketplace(r.data));
          setRecentlyViewed(resolved);
        });
      } else {
        setRecentlyViewed([]);
      }
    } catch (e) {
      console.error(e);
    }
    return () => {
      active = false;
    };
  }, [property]);

  // Handlers
  const handleToggleSave = () => {
    if (property) {
      onToggleSaveProperty(property);
    }
  };

  const handleToggleCompare = (item: MarketplaceProperty) => {
    setCompareIds((prev) => {
      const next = new Set(prev);
      if (next.has(item.id)) {
        next.delete(item.id);
      } else {
        if (next.size >= 4) {
          alert('You can compare up to 4 properties at once.');
          return prev;
        }
        next.add(item.id);
      }
      return next;
    });
  };

  const openEnquiryModal = () => {
    setIsContactModalOpen(true);
  };

  const handleShare = () => {
    if (!property) return;
    if (navigator.share) {
      navigator.share({
        title: property.title,
        text: `Explore ${property.title} in ${property.locality}, ${property.city} on 99 HECTARES`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2500);
    }
  };

  // Loading skeleton state
  if (loading) {
    return (
      <div className="bg-[#fbfbfd] min-h-screen py-8">
        <PropertyDetailSkeleton />
      </div>
    );
  }

  // Server / Network Error State (distinct from 404 Property Not Found)
  if (!property && loadError) {
    const variant =
      loadErrorStatus === 0 || loadErrorStatus === 408
        ? 'network'
        : loadErrorStatus === 503
        ? 'unavailable'
        : '500';
    return (
      <AppErrorState
        variant={variant}
        description={loadError}
        onRetry={() => window.location.reload()}
        onNavigateHome={onNavigateHome}
      />
    );
  }

  // 404 / Not Found State
  if (!property) {
    return (
      <div className="bg-[#fbfbfd] min-h-screen py-16 px-4">
        <div className="max-w-2xl mx-auto text-center space-y-6 bg-white p-8 sm:p-12 rounded-2xl border border-slate-200 shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto border border-amber-200">
            <AlertCircle className="w-8 h-8" />
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
              {loadError ? 'Unable to Load Property' : 'Property Not Found'}
            </h1>
            <p className="text-sm text-slate-500 mt-2 max-w-md mx-auto">
              {loadError || 'The property you are looking for may have been sold, unlisted, or the link may be outdated.'}
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={() => onNavigateRoute('/buy')}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-sm transition-colors"
            >
              Explore Properties For Sale
            </button>
            <button
              onClick={onNavigateHome}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-sm transition-colors flex items-center justify-center gap-2"
            >
              <Home className="w-4 h-4" />
              <span>Go to Home Page</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Determine listing route name for breadcrumb
  const listingRoute = property.listingType === 'rent'
    ? 'rent'
    : property.listingType === 'commercial'
      ? 'commercial'
      : property.listingType === 'land'
        ? 'land'
        : 'buy';

  const listingRouteLabel = property.listingType === 'rent'
    ? 'Rent'
    : property.listingType === 'commercial'
      ? 'Commercial'
      : property.listingType === 'land'
        ? 'Plots & Land'
        : 'Buy';

  const isSaved = savedIdsSet.has(property.id);
  const isApproved = property.isApproved ?? property.verified;

  return (
    <div className="bg-[#fbfbfd] min-h-screen pb-36 sm:pb-44 pb-[calc(10rem+env(safe-area-inset-bottom))]" data-purpose="property-detail-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        
        {/* Section 1: Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center flex-wrap gap-1.5 text-xs text-slate-500">
          <button
            onClick={onNavigateHome}
            className="flex items-center gap-1 hover:text-blue-600 font-medium transition-colors"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Home</span>
          </button>
          <ChevronRight className="w-3 h-3 text-slate-300" />

          <button
            onClick={() => onNavigateRoute(`/${listingRoute}`)}
            className="hover:text-blue-600 font-medium transition-colors"
          >
            {listingRouteLabel}
          </button>
          <ChevronRight className="w-3 h-3 text-slate-300" />

          <button
            onClick={() => onNavigateRoute(`/${listingRoute}`, { location: property.city.toLowerCase() })}
            className="hover:text-blue-600 font-medium transition-colors"
          >
            {property.city}
          </button>
          <ChevronRight className="w-3 h-3 text-slate-300" />

          <button
            onClick={() => onNavigateRoute(`/${listingRoute}`, { location: property.locality.toLowerCase() })}
            className="hover:text-blue-600 font-medium transition-colors"
          >
            {property.locality}
          </button>
          <ChevronRight className="w-3 h-3 text-slate-300" />

          <span className="text-slate-900 font-semibold truncate max-w-xs sm:max-w-md">
            {property.title}
          </span>
        </nav>

        {/* Section 2: Property Hero & Multi-Photo Showcase */}
        <PropertyHeroGallery
          property={property}
          isSaved={isSaved}
          onToggleSave={handleToggleSave}
        />

        {/* Master Content Layout: 2 Columns on Desktop */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Main Content Column (8 cols) */}
          <div className="lg:col-span-8 space-y-8 min-w-0">
            
            {/* Section 3 & 4: Property Summary & Key Actions */}
            <PropertySummary
              property={property}
              isSaved={isSaved}
              onToggleSave={handleToggleSave}
              onContactAgent={openEnquiryModal}
              onScheduleVisit={() => setIsScheduleVisitOpen(true)}
              onOpenEmiCalculator={onOpenEmiCalculator}
            />

            {!isApproved && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-900 uppercase tracking-wider">
                    <Lock className="w-3.5 h-3.5 text-amber-600" />
                    <span>Pending Admin Approval · Selected Details Visible</span>
                  </div>
                  <p className="text-xs text-amber-800 leading-relaxed">
                    Full legal documents, floor plans, and direct showcase assets remain locked until Admin verification is completed. To update details or request faster approval, reach out via our Official Company Helpline
                    {officialContactReady && officialPhone ? (
                      <> (<strong className="font-mono">{officialPhone}</strong>)</>
                    ) : null}.
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={!officialContactReady}
                    onClick={() => openCall()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-45 text-white text-xs font-semibold transition cursor-pointer"
                  >
                    <Phone className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{officialContactReady && officialPhone ? officialPhone : 'Call Desk'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={!officialContactReady}
                    onClick={() => openWhatsApp(property.title, property.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-45 text-white text-xs font-semibold transition cursor-pointer"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp Desk</span>
                  </button>
                </div>
              </div>
            )}

            {/* Section 5: Property Highlights Strip */}
            <PropertyHighlights property={property} />

            {/* Section 6: About Property Description */}
            <AboutProperty property={property} />

            {/* Section 7: Property Features & Technical Specs */}
            <PropertyFeatures property={property} />

            {/* Section 8: Amenities & Facilities Grid */}
            <AmenityGrid property={property} />

            {isApproved ? (
              <>
                {/* Section 9: Floor Plan Viewer */}
                <FloorPlanViewer property={property} />

                {/* Section 10: Property Photo Showcase Categorized */}
                <PropertyGallery property={property} />

                {/* Section 11: 360° Virtual Tour */}
                <Property360Viewer property={property} />

                {/* Section 12: Location & Neighborhood Landmarks */}
                <LocationSection property={property} />

                {/* Section 13: Price & Locality Market Insights */}
                <PriceInsight property={property} />

                {/* Section 14: Property Legal Documents & Compliance */}
                <PropertyDocuments property={property} />
              </>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 text-center space-y-3 shadow-xs">
                <div className="w-11 h-11 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto">
                  <Lock className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  Additional Property Sections Locked Until Admin Approval
                </h3>
                <p className="text-xs text-slate-500 max-w-lg mx-auto leading-relaxed">
                  Floor plans, full media showcase, 360° tour, locality insights, and compliance documents will unlock once the platform Admin approves this listing.
                  {officialContactReady && officialPhone
                    ? ` Need to update listing information? Call or WhatsApp ${officialPhone}.`
                    : ''}
                </p>
              </div>
            )}

            {/* Section 18: Resident & Buyer Reviews */}
            <PropertyReviews property={property} />

            {/* Final CTA Section */}
            <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white p-8 sm:p-10 shadow-xl relative overflow-hidden border border-slate-700">
              <div className="absolute top-0 right-0 -mt-12 -mr-12 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

              <div className="relative z-10 max-w-2xl space-y-4">
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500 text-slate-950">
                  <Sparkles className="w-3.5 h-3.5 fill-current" />
                  {isApproved ? 'Exclusive Verified Property' : 'Pending Admin Approval'}
                </span>
                <h3 className="text-2xl sm:text-3xl font-serif font-bold text-white">
                  Interested in this property or looking for similar homes in {property.locality}?
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Our certified residential advisors can arrange a customized private site visit, review full title deeds, and negotiate pre-launch developer terms.
                </p>

                <div className="pt-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <button
                    onClick={() => setIsScheduleVisitOpen(true)}
                    className="px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold shadow-sm transition-all flex items-center justify-center gap-2"
                  >
                    <Calendar className="w-4 h-4 text-amber-400" />
                    <span>Schedule Private Viewing</span>
                  </button>

                  <button
                    onClick={openEnquiryModal}
                    className="px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-semibold border border-white/20 transition-all flex items-center justify-center gap-2"
                  >
                    <PhoneCall className="w-4 h-4 text-emerald-400" />
                    <span>Speak with Listing Advisor</span>
                  </button>
                </div>
              </div>
            </div>

          </div>

          {/* Right Aside Sidebar: Agent Profile & Direct Enquiry (4 cols) */}
          <div className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
            
            {/* Section 15: Agent / Owner Card */}
            <AgentCard
              property={property}
              onSendEnquiry={openEnquiryModal}
            />

            {/* Section 16: Enquiry Form / Lead Capture */}
            <div ref={enquiryRef}>
              <EnquiryForm
                property={property}
                onScheduleVisitClick={() => setIsScheduleVisitOpen(true)}
              />
            </div>

            {/* Quick Property Highlights Summary Card in Sidebar */}
            <div className="bg-slate-50/80 rounded-2xl border border-slate-200/80 p-5 text-xs text-slate-600 space-y-3">
              <div className="flex items-center justify-between font-bold text-slate-800 pb-2 border-b border-slate-200">
                <span>Verified Listing Highlights</span>
                <span className="text-blue-600 font-mono">99H-{property.id}</span>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Carpet Area</span>
                  <span className="font-semibold text-slate-800">{property.carpetArea || Math.round(property.area * 0.78)} sq.ft</span>
                </div>
                <div className="flex justify-between">
                  <span>Possession Timeline</span>
                  <span className="font-semibold text-slate-800">{property.status}</span>
                </div>
                <div className="flex justify-between">
                  <span>Price / sq.ft</span>
                  <span className="font-semibold text-slate-800">{property.pricePerSqFt || property.pricePerSqft}</span>
                </div>
                <div className="flex justify-between">
                  <span>RERA Approved</span>
                  <span className="font-semibold text-emerald-700">{property.reraApproved ? 'Yes (Certified)' : 'Under Review'}</span>
                </div>
              </div>
            </div>

          </div>

        </div>

        {/* Section 19: Similar Properties (4 Recommendations) */}
        <SimilarProperties
          properties={similarProps}
          savedIds={savedIdsSet}
          onToggleSave={onToggleSaveProperty}
          compareIds={compareIds}
          onToggleCompare={handleToggleCompare}
          onQuickView={onQuickViewProperty || (() => {})}
          onSelectProperty={(p) => {
            if (p.slug) {
              onNavigateRoute(`/property/${p.slug}`);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          locality={property.locality}
        />

        {/* Section 20: Recently Viewed Properties */}
        <RecentlyViewedProperties
          properties={recentlyViewed}
          savedIds={savedIdsSet}
          onToggleSave={onToggleSaveProperty}
          compareIds={compareIds}
          onToggleCompare={handleToggleCompare}
          onQuickView={onQuickViewProperty || (() => {})}
          onSelectProperty={(p) => {
            if (p.slug) {
              onNavigateRoute(`/property/${p.slug}`);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
        />

      </div>

      {/* Section 21: Sticky Contact Bar (Desktop float on scroll + Mobile fixed bottom) */}
      <StickyContactBar
        property={property}
        onContactAgent={openEnquiryModal}
        onScheduleVisit={() => setIsScheduleVisitOpen(true)}
        isSaved={isSaved}
        onToggleSave={handleToggleSave}
      />

      {/* Section 17: Schedule Visit Interactive Modal */}
      <ScheduleVisitModal
        property={property}
        isOpen={isScheduleVisitOpen}
        onClose={() => setIsScheduleVisitOpen(false)}
      />

      {/* In-place Contact / Send Inquiry Modal (centered viewport overlay, no page jump) */}
      {isContactModalOpen && property && (
        <ContactAgentModal
          item={property}
          onClose={() => setIsContactModalOpen(false)}
        />
      )}
    </div>
  );
};
