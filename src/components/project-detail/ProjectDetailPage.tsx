import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  MapPin, 
  ShieldCheck, 
  Calendar, 
  Layers, 
  Maximize2, 
  ArrowLeft, 
  ArrowRight, 
  PhoneCall, 
  Check, 
  Download, 
  Share2, 
  ChevronRight,
  Sparkles,
  TreePine,
  Car,
  Home
} from 'lucide-react';
import { MARKETPLACE_PROJECTS, MARKETPLACE_PROPERTIES } from '../../data/marketplaceData';
import { MarketplaceProject } from '../../types/marketplace';
import { projectsService, inquiriesService, ProjectDetailResponse, tokenStorage } from '../../api';

interface ProjectDetailPageProps {
  slug: string | null;
  onNavigateRoute: (path: string, params?: Record<string, string>) => void;
  onNavigateHome: () => void;
}

export const ProjectDetailPage: React.FC<ProjectDetailPageProps> = ({
  slug,
  onNavigateRoute,
  onNavigateHome
}) => {
  const [copiedShare, setCopiedShare] = useState(false);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [selectedBhk, setSelectedBhk] = useState<string>('3 BHK');
  const [isEnquirySubmitted, setIsEnquirySubmitted] = useState(false);
  const [enquiryForm, setEnquiryForm] = useState({ name: '', phone: '', email: '', preferredTime: 'Morning' });
  const [apiProject, setApiProject] = useState<ProjectDetailResponse | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (slug) {
      projectsService
        .get(slug)
        .then((res) => {
          if (res?.data) {
            setApiProject(res.data);
          }
        })
        .catch(() => {});
    }
  }, [slug]);

  const fallbackProject: MarketplaceProject | undefined = MARKETPLACE_PROJECTS.find(
    p => p.slug === slug || p.id === slug
  ) || MARKETPLACE_PROJECTS[0];

  const project: MarketplaceProject = apiProject ? {
    id: String(apiProject.id),
    name: apiProject.name,
    slug: apiProject.slug || `project-${apiProject.id}`,
    builder: apiProject.builder?.company_name || 'Top Developer',
    location: `${apiProject.locality?.name || 'Sector 57'}, ${apiProject.city?.name || 'Gurgaon'}`,
    locality: apiProject.locality?.name || 'Sector 57',
    city: apiProject.city?.name || 'Gurgaon',
    state: 'Haryana',
    status: (apiProject.status === 'UNDER_CONSTRUCTION' ? 'Under Construction' : 'New Launch') as any,
    coordinates: {
      lat: apiProject.latitude || 28.4595,
      lng: apiProject.longitude || 77.0266,
    },
    priceRange: apiProject.price_from && apiProject.price_to
      ? `₹ ${(Number(apiProject.price_from) / 10000000).toFixed(2)} - ${(Number(apiProject.price_to) / 10000000).toFixed(2)} Cr`
      : 'Price On Request',
    minPrice: apiProject.price_from ? Number(apiProject.price_from) : (fallbackProject?.minPrice || 10000000),
    maxPrice: apiProject.price_to ? Number(apiProject.price_to) : (fallbackProject?.maxPrice || 50000000),
    configurations: ['2 BHK', '3 BHK', '4 BHK'],
    totalUnits: apiProject.total_units ? String(apiProject.total_units) : (fallbackProject?.totalUnits || '450'),
    totalTowers: apiProject.total_towers ? String(apiProject.total_towers) : (fallbackProject?.totalTowers || '6'),
    possession: apiProject.possession_date || 'Dec 2027',
    reraApproved: !!apiProject.rera_number,
    reraId: apiProject.rera_number || 'HRERA-GGM-782-2024',
    featured: true,
    image: apiProject.media && apiProject.media.length > 0 ? apiProject.media[0].url : fallbackProject?.image || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80',
    gallery: apiProject.media?.map(m => m.url) || fallbackProject?.gallery || [],
    description: apiProject.description || fallbackProject?.description || '',
    highlightPoints: fallbackProject?.highlightPoints || ['Prime Expressway Corridor', 'Olympic Swimming Pool', 'RERA compliant'],
    amenities: apiProject.amenities?.map(a => a.name) || ['Clubhouse', 'Swimming Pool', 'Gymnasium', 'Landscaped Gardens'],
    createdAt: apiProject.created_at || new Date().toISOString(),
  } : fallbackProject;

  if (!project) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center bg-[#f8fafc]">
        <Building2 className="w-16 h-16 text-slate-300 mb-4" />
        <h2 className="text-2xl font-serif font-bold text-slate-900">Project Not Found</h2>
        <p className="text-xs text-slate-500 mt-2 mb-6">The requested residential development is not available.</p>
        <button
          onClick={() => onNavigateRoute('/projects')}
          className="px-6 py-3 rounded-full bg-blue-600 text-white font-semibold text-xs"
        >
          Browse All Projects
        </button>
      </div>
    );
  }

  const builderSlug = project.builder.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const photos = project.gallery && project.gallery.length > 0 ? project.gallery : [project.image];

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: project.name,
        text: `Explore ${project.name} by ${project.builder} on 99 HECTARES`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2500);
    }
  };

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (tokenStorage.getAccess()) {
      try {
        await inquiriesService.create({
          project_id: Number(project.id) || undefined,
          name: enquiryForm.name,
          email: enquiryForm.email,
          phone: enquiryForm.phone,
          message: `Interested in ${selectedBhk} configuration at ${project.name}. Preferred contact time: ${enquiryForm.preferredTime}`,
          source: 'project_detail',
        });
      } catch (err) {
        console.error('Failed to submit project inquiry via API:', err);
      }
    }
    setIsEnquirySubmitted(true);
  };

  return (
    <div className="bg-[#f8fafc] min-h-screen pb-16">
      
      {/* Breadcrumbs Navigation */}
      <div className="bg-white border-b border-slate-200 py-3">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center space-x-2 text-xs text-slate-500 font-medium overflow-x-auto whitespace-nowrap">
            <button onClick={onNavigateHome} className="hover:text-blue-600 transition flex items-center gap-1">
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <button onClick={() => onNavigateRoute('/projects')} className="hover:text-blue-600 transition">
              Projects
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <button 
              onClick={() => onNavigateRoute('/projects', { location: project.city.toLowerCase() })}
              className="hover:text-blue-600 transition"
            >
              {project.city}
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="text-slate-900 font-semibold truncate max-w-[200px]">
              {project.name}
            </span>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        
        {/* Project Header Strip */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm mb-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200">
                {project.status}
              </span>
              {project.reraApproved && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>RERA Approved: {project.reraId}</span>
                </span>
              )}
            </div>

            <h1 className="font-serif text-2xl sm:text-4xl font-bold text-slate-900">
              {project.name}
            </h1>
            
            <p className="text-sm text-slate-600 mt-1 flex items-center gap-1.5 flex-wrap">
              <span>By</span>
              <button
                onClick={() => onNavigateRoute(`/builders/${builderSlug}`)}
                className="font-bold text-blue-600 hover:underline cursor-pointer"
              >
                {project.builder}
              </button>
              <span>•</span>
              <span className="flex items-center gap-1 text-slate-500">
                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                {project.location}
              </span>
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="text-left sm:text-right">
              <span className="text-xs text-slate-500 block">Price Range</span>
              <span className="text-2xl sm:text-3xl font-bold text-slate-900 font-mono">
                {project.priceRange}
              </span>
              <span className="text-[11px] text-slate-500 block">Possession: {project.possession}</span>
            </div>

            <button
              onClick={handleShare}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium text-xs flex items-center gap-1.5 transition cursor-pointer"
              title="Share project"
            >
              {copiedShare ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4" />}
              <span>{copiedShare ? 'Copied' : 'Share'}</span>
            </button>
          </div>
        </div>

        {/* Gallery Visual Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-8">
          <div className="lg:col-span-8 h-[340px] sm:h-[460px] rounded-3xl overflow-hidden relative shadow-md bg-slate-100">
            <img
              src={photos[activePhotoIdx] || project.image}
              alt={project.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-4 left-4 bg-slate-950/80 backdrop-blur-md text-white text-xs px-3 py-1.5 rounded-full font-medium">
              Photo {activePhotoIdx + 1} of {photos.length}
            </div>
          </div>

          <div className="lg:col-span-4 flex lg:flex-col gap-3 overflow-x-auto lg:overflow-visible">
            {photos.map((img, i) => (
              <div
                key={i}
                onClick={() => setActivePhotoIdx(i)}
                className={`relative rounded-2xl overflow-hidden h-24 lg:h-[140px] w-36 lg:w-full shrink-0 cursor-pointer border-2 transition ${
                  activePhotoIdx === i ? 'border-blue-600 shadow-md' : 'border-transparent opacity-80 hover:opacity-100'
                }`}
              >
                <img src={img} alt="Thumbnail" className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        </div>

        {/* 2-Column Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Main Info Column */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* Project Quick Overview Badges */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm">
              <h2 className="font-serif text-xl font-bold text-slate-900 mb-6">
                Project Overview &amp; Master Specifications
              </h2>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-6 border-b border-slate-100 text-center sm:text-left">
                <div>
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">Land Parcel</span>
                  <span className="text-base font-bold text-slate-900">{project.landArea || '25 Acres'}</span>
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">Towers / Height</span>
                  <span className="text-base font-bold text-slate-900">{project.totalTowers || '6 Towers / G+32'}</span>
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">Total Inventory</span>
                  <span className="text-base font-bold text-slate-900">{project.totalUnits || '540 Luxury Units'}</span>
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">Possession Date</span>
                  <span className="text-base font-bold text-slate-900">{project.possession}</span>
                </div>
              </div>

              {/* Highlights Bullet points */}
              <div className="pt-6">
                <h3 className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-3">
                  Signature Highlights
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {project.highlightPoints.map((hl, i) => (
                    <div key={i} className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0 text-[10px] font-bold mt-0.5">
                        ✓
                      </div>
                      <span className="text-xs font-medium text-slate-800 leading-snug">{hl}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Description */}
              <div className="mt-6 pt-6 border-t border-slate-100">
                <p className="text-sm text-slate-600 leading-relaxed">
                  {project.description}
                </p>
              </div>
            </div>

            {/* Configurations & Unit Plans */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm">
              <h2 className="font-serif text-xl font-bold text-slate-900 mb-2">
                Available Unit Configurations
              </h2>
              <p className="text-xs text-slate-500 mb-6">
                Architectural layouts with carpet area declarations as per RERA statutory norms.
              </p>

              <div className="flex items-center gap-2 mb-6 border-b border-slate-100 pb-3">
                {project.configurations.map((bhk) => (
                  <button
                    key={bhk}
                    onClick={() => setSelectedBhk(bhk)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                      selectedBhk === bhk
                        ? 'bg-blue-600 text-white shadow-md'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {bhk}
                  </button>
                ))}
              </div>

              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-6">
                <div>
                  <div className="text-base font-bold text-slate-900">
                    Luxury {selectedBhk} Residence
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Super Built-up: <strong className="text-slate-800">1,950 – 2,450 sq.ft</strong> • Carpet: <strong className="text-slate-800">1,480 sq.ft</strong>
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Includes 3 Balconies, Italian Marble Foyer, Servant Room with bath.
                  </p>
                </div>

                <div className="text-right sm:border-l sm:border-slate-200 sm:pl-6 shrink-0">
                  <span className="text-[11px] text-slate-400 block">Indicative Starting Price</span>
                  <span className="text-xl font-bold text-slate-900 font-mono">
                    {project.priceRange.split('–')[0] || '₹ 1.8 Cr'}
                  </span>
                  <button
                    onClick={() => {
                      const el = document.getElementById('enquiry-form');
                      if (el) el.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="mt-2 px-4 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold block w-full text-center"
                  >
                    Request Layout
                  </button>
                </div>
              </div>
            </div>

            {/* Amenities Grid */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm">
              <h2 className="font-serif text-xl font-bold text-slate-900 mb-6">
                Resort &amp; Lifestyle Amenities
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {project.amenities.map((amenity, i) => (
                  <div key={i} className="p-3.5 rounded-xl border border-slate-200 bg-white flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                      <Sparkles className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-xs font-semibold text-slate-800">{amenity}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Right Sticky Sidebar: Contact & Site Visit Form */}
          <div className="lg:col-span-4 sticky top-24 space-y-6">
            
            <div id="enquiry-form" className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xl">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                  Developer Direct Access
                </span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              </div>

              <h3 className="font-serif text-lg sm:text-xl font-bold text-slate-900">
                Book a VIP Site Visit
              </h3>
              <p className="text-xs text-slate-500 mt-1 mb-6">
                Receive official e-brochure, floor plans and verified pricing directly on your phone.
              </p>

              {isEnquirySubmitted ? (
                <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-center">
                  <div className="w-10 h-10 rounded-full bg-emerald-500 text-white flex items-center justify-center mx-auto mb-3">
                    ✓
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm">Appointment Requested!</h4>
                  <p className="text-xs text-slate-600 mt-1">
                    The {project.builder} sales relationship manager will call you shortly.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleEnquirySubmit} className="space-y-4">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={enquiryForm.name}
                      onChange={(e) => setEnquiryForm({ ...enquiryForm, name: e.target.value })}
                      placeholder="e.g. Rajesh Kumar"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-blue-600 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Mobile Number (+91)
                    </label>
                    <input
                      type="tel"
                      required
                      maxLength={10}
                      value={enquiryForm.phone}
                      onChange={(e) => setEnquiryForm({ ...enquiryForm, phone: e.target.value.replace(/\D/g, '') })}
                      placeholder="98765 43210"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-blue-600 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 uppercase tracking-wider mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={enquiryForm.email}
                      onChange={(e) => setEnquiryForm({ ...enquiryForm, email: e.target.value })}
                      placeholder="rajesh@example.com"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:border-blue-600 focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition cursor-pointer"
                  >
                    Confirm Site Visit &amp; Download Brochure
                  </button>
                </form>
              )}

              <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                <span>Free pickup &amp; drop available</span>
                <span className="font-semibold text-emerald-600">Zero Commission</span>
              </div>
            </div>

            {/* Developer Trust Card */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                Developer Background
              </span>
              <h4 className="font-bold text-slate-900 text-base">{project.builder}</h4>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Reputed institutional developer delivering architectural excellence across prime Indian metros.
              </p>
              <button
                onClick={() => onNavigateRoute(`/builders/${builderSlug}`)}
                className="mt-3 text-xs font-bold text-blue-600 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>View all projects by {project.builder}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
