import { 
  MarketplaceProperty, 
  MarketplaceProject, 
  MarketplaceFilterState, 
  MarketplaceRoute,
  SortOption 
} from '../types/marketplace';
import { 
  SALE_PROPERTIES, 
  RENT_PROPERTIES, 
  COMMERCIAL_PROPERTIES, 
  LAND_PROPERTIES, 
  MARKETPLACE_PROJECTS,
  POPULAR_LOCATIONS
} from '../data/marketplaceData';

export const propertyService = {
  // Get raw pool for a route
  getPoolForRoute(route: MarketplaceRoute): MarketplaceProperty[] {
    switch (route) {
      case 'buy':
        return SALE_PROPERTIES;
      case 'rent':
        return RENT_PROPERTIES;
      case 'commercial':
        return COMMERCIAL_PROPERTIES;
      case 'land':
        return LAND_PROPERTIES;
      default:
        return SALE_PROPERTIES;
    }
  },

  getAllProperties(): MarketplaceProperty[] {
    return [
      ...SALE_PROPERTIES,
      ...RENT_PROPERTIES,
      ...COMMERCIAL_PROPERTIES,
      ...LAND_PROPERTIES
    ];
  },

  getAllProjects(): MarketplaceProject[] {
    return MARKETPLACE_PROJECTS;
  },

  getLocations(): string[] {
    return POPULAR_LOCATIONS;
  },

  getPropertyBySlug(slugOrId: string): MarketplaceProperty | undefined {
    const all = this.getAllProperties();
    return all.find(p => p.slug === slugOrId || p.id === slugOrId);
  },

  getProjectBySlug(slugOrId: string): MarketplaceProject | undefined {
    return MARKETPLACE_PROJECTS.find(p => p.slug === slugOrId || p.id === slugOrId);
  },

  // Check if any active user filter has been applied beyond defaults
  hasActiveFilters(filters: MarketplaceFilterState): boolean {
    if (filters.query && filters.query.trim().length > 0) return true;
    if (filters.location && filters.location.trim().length > 0) return true;
    if (filters.minPrice !== null && filters.minPrice > 0) return true;
    if (filters.maxPrice !== null && filters.maxPrice > 0) return true;
    if (filters.bhk && filters.bhk.length > 0 && !filters.bhk.includes('Any BHK')) return true;
    if (filters.propertyTypes && filters.propertyTypes.length > 0 && !filters.propertyTypes.includes('All')) return true;
    if (filters.minArea !== null && filters.minArea > 0) return true;
    if (filters.maxArea !== null && filters.maxArea > 0) return true;
    if (filters.status && filters.status.length > 0 && !filters.status.includes('All')) return true;
    if (filters.amenities && filters.amenities.length > 0) return true;
    if (filters.postedBy && filters.postedBy.length > 0 && !filters.postedBy.includes('All')) return true;
    if (filters.reraApprovedOnly) return true;
    if (filters.bathrooms && filters.bathrooms.length > 0) return true;
    if (filters.parking && filters.parking.length > 0) return true;
    if (filters.furnishing && filters.furnishing.length > 0) return true;
    if (filters.facing && filters.facing.length > 0) return true;
    if (filters.builder && filters.builder.trim().length > 0) return true;
    if (filters.categoryTab && filters.categoryTab !== 'All' && filters.categoryTab !== 'Residential') return true;
    return false;
  },

  // Filter Properties with fallback guarantees
  filterProperties(
    route: MarketplaceRoute,
    filters: MarketplaceFilterState,
    sortOption: SortOption = 'relevance'
  ): { items: MarketplaceProperty[]; totalMatched: number; isFallback: boolean } {
    const rawPool = this.getPoolForRoute(route);
    const hasFilter = this.hasActiveFilters(filters);

    if (!hasFilter) {
      // Return curated fallback list for that route, sorted
      const sorted = this.sortProperties([...rawPool], sortOption);
      return {
        items: sorted,
        totalMatched: sorted.length,
        isFallback: true
      };
    }

    const filtered = rawPool.filter((item) => {
      // 1. Text Query (Search input)
      if (filters.query && filters.query.trim().length > 0) {
        const q = filters.query.toLowerCase().trim();
        const matchesQuery = 
          item.title.toLowerCase().includes(q) ||
          item.location.toLowerCase().includes(q) ||
          item.locality.toLowerCase().includes(q) ||
          item.city.toLowerCase().includes(q) ||
          item.propertyType.toLowerCase().includes(q) ||
          (item.builderName && item.builderName.toLowerCase().includes(q));
        if (!matchesQuery) return false;
      }

      // 2. Specific Location filter
      if (filters.location && filters.location.trim().length > 0) {
        const loc = filters.location.toLowerCase().trim();
        const matchesLoc = 
          item.city.toLowerCase().includes(loc) ||
          item.locality.toLowerCase().includes(loc) ||
          item.location.toLowerCase().includes(loc);
        if (!matchesLoc) return false;
      }

      // 3. Category Tab filter
      if (filters.categoryTab && filters.categoryTab !== 'All') {
        const tab = filters.categoryTab.toLowerCase();
        if (tab === 'apartments' && item.propertyType.toLowerCase() !== 'apartment') return false;
        if (tab === 'villas' && item.propertyType.toLowerCase() !== 'villa') return false;
        if (tab === 'independent houses' && !item.propertyType.toLowerCase().includes('house') && !item.propertyType.toLowerCase().includes('floor')) return false;
        if (tab === 'plots / land' && !item.propertyType.toLowerCase().includes('plot') && !item.propertyType.toLowerCase().includes('land')) return false;
        if (tab === 'commercial' && item.listingType !== 'commercial' && item.propertyType !== 'Commercial') return false;
        if (tab === 'pg / co-living' && item.propertyType.toLowerCase() !== 'studio') return false;
        if (tab === 'office' && item.propertyType.toLowerCase() !== 'office') return false;
        if (tab === 'shop' && item.propertyType.toLowerCase() !== 'shop') return false;
        if (tab === 'showroom' && item.propertyType.toLowerCase() !== 'showroom') return false;
        if (tab === 'warehouse' && item.propertyType.toLowerCase() !== 'warehouse') return false;
        if (tab === 'industrial' && item.propertyType.toLowerCase() !== 'industrial') return false;
        if (tab === 'plots' && !item.propertyType.toLowerCase().includes('plot')) return false;
        if (tab === 'agricultural land' && !item.propertyType.toLowerCase().includes('agricultural')) return false;
        if (tab === 'residential land' && !item.propertyType.toLowerCase().includes('residential')) return false;
        if (tab === 'commercial land' && !item.propertyType.toLowerCase().includes('commercial')) return false;
      }

      // 4. Property Type filter
      if (filters.propertyTypes && filters.propertyTypes.length > 0 && !filters.propertyTypes.includes('All')) {
        const matchesType = filters.propertyTypes.some(t => 
          item.propertyType.toLowerCase() === t.toLowerCase() ||
          (t === 'Plot' && item.propertyType.toLowerCase().includes('plot')) ||
          (t === 'Land' && item.propertyType.toLowerCase().includes('land'))
        );
        if (!matchesType) return false;
      }

      // 5. Price Range
      if (filters.minPrice !== null && item.price < filters.minPrice) return false;
      if (filters.maxPrice !== null && item.price > filters.maxPrice) return false;

      // 6. BHK filter
      if (filters.bhk && filters.bhk.length > 0 && !filters.bhk.includes('Any BHK') && !filters.bhk.includes('Any')) {
        if (!item.bhk) return false;
        const itemBhkStr = String(item.bhk).toLowerCase();
        const matchesBhk = filters.bhk.some(b => {
          if (b.includes('5+')) return itemBhkStr.includes('5') || itemBhkStr.includes('6');
          return itemBhkStr.includes(b.split(' ')[0].toLowerCase());
        });
        if (!matchesBhk) return false;
      }

      // 7. Area Range
      if (filters.minArea !== null && item.area < filters.minArea) return false;
      if (filters.maxArea !== null && item.area > filters.maxArea) return false;

      // 8. Status / Possession
      if (filters.status && filters.status.length > 0 && !filters.status.includes('All')) {
        if (!filters.status.includes(item.status)) return false;
      }

      // 9. Amenities
      if (filters.amenities && filters.amenities.length > 0) {
        const hasAllAmenities = filters.amenities.every(amenity => 
          item.amenities.some(itemAmenity => itemAmenity.toLowerCase().includes(amenity.toLowerCase()))
        );
        if (!hasAllAmenities) return false;
      }

      // 10. Posted By
      if (filters.postedBy && filters.postedBy.length > 0 && !filters.postedBy.includes('All')) {
        if (!filters.postedBy.includes(item.postedBy)) return false;
      }

      // 11. RERA Approved
      if (filters.reraApprovedOnly && !item.reraApproved) return false;

      // 12. Furnishing
      if (filters.furnishing && filters.furnishing.length > 0) {
        if (!item.furnishing || !filters.furnishing.includes(item.furnishing)) return false;
      }

      // 13. Facing
      if (filters.facing && filters.facing.length > 0) {
        if (!item.facing || !filters.facing.includes(item.facing)) return false;
      }

      // 14. Bathrooms
      if (filters.bathrooms && filters.bathrooms.length > 0) {
        if (!item.bathrooms) return false;
        const matchesBath = filters.bathrooms.some(b => {
          if (b.includes('4+')) return (item.bathrooms ?? 0) >= 4;
          return item.bathrooms === parseInt(b);
        });
        if (!matchesBath) return false;
      }

      return true;
    });

    const sorted = this.sortProperties(filtered, sortOption);
    return {
      items: sorted,
      totalMatched: sorted.length,
      isFallback: false
    };
  },

  // Filter Projects
  filterProjects(
    filters: MarketplaceFilterState,
    sortOption: SortOption = 'relevance'
  ): { items: MarketplaceProject[]; totalMatched: number; isFallback: boolean } {
    const rawProjects = MARKETPLACE_PROJECTS;
    const hasFilter = this.hasActiveFilters(filters);

    if (!hasFilter) {
      const sorted = this.sortProjects([...rawProjects], sortOption);
      return {
        items: sorted,
        totalMatched: sorted.length,
        isFallback: true
      };
    }

    const filtered = rawProjects.filter((proj) => {
      // 1. Text Query
      if (filters.query && filters.query.trim().length > 0) {
        const q = filters.query.toLowerCase().trim();
        const matchesQuery = 
          proj.name.toLowerCase().includes(q) ||
          proj.builder.toLowerCase().includes(q) ||
          proj.location.toLowerCase().includes(q) ||
          proj.city.toLowerCase().includes(q);
        if (!matchesQuery) return false;
      }

      // 2. Location
      if (filters.location && filters.location.trim().length > 0) {
        const loc = filters.location.toLowerCase().trim();
        const matchesLoc = 
          proj.city.toLowerCase().includes(loc) ||
          proj.location.toLowerCase().includes(loc);
        if (!matchesLoc) return false;
      }

      // 3. Status
      if (filters.status && filters.status.length > 0 && !filters.status.includes('All')) {
        if (!filters.status.includes(proj.status)) return false;
      }

      // 4. Price
      if (filters.minPrice !== null && proj.maxPrice < filters.minPrice) return false;
      if (filters.maxPrice !== null && proj.minPrice > filters.maxPrice) return false;

      // 5. BHK Configurations
      if (filters.bhk && filters.bhk.length > 0 && !filters.bhk.includes('Any BHK') && !filters.bhk.includes('Any')) {
        const matchesAnyConfig = filters.bhk.some(b => 
          proj.configurations.some(c => c.includes(b.split(' ')[0]))
        );
        if (!matchesAnyConfig) return false;
      }

      // 6. Builder
      if (filters.builder && filters.builder.trim().length > 0) {
        if (!proj.builder.toLowerCase().includes(filters.builder.toLowerCase())) return false;
      }

      // 7. RERA
      if (filters.reraApprovedOnly && !proj.reraApproved) return false;

      return true;
    });

    const sorted = this.sortProjects(filtered, sortOption);
    return {
      items: sorted,
      totalMatched: sorted.length,
      isFallback: false
    };
  },

  // Sorting for Properties
  sortProperties(properties: MarketplaceProperty[], sort: SortOption): MarketplaceProperty[] {
    const list = [...properties];
    switch (sort) {
      case 'price_asc':
        return list.sort((a, b) => a.price - b.price);
      case 'price_desc':
        return list.sort((a, b) => b.price - a.price);
      case 'area_asc':
        return list.sort((a, b) => a.area - b.area);
      case 'area_desc':
        return list.sort((a, b) => b.area - a.area);
      case 'newest':
        return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      case 'relevance':
      default:
        return list.sort((a, b) => {
          if (a.featured && !b.featured) return -1;
          if (!a.featured && b.featured) return 1;
          return 0;
        });
    }
  },

  // Sorting for Projects
  sortProjects(projects: MarketplaceProject[], sort: SortOption): MarketplaceProject[] {
    const list = [...projects];
    switch (sort) {
      case 'price_asc':
        return list.sort((a, b) => a.minPrice - b.minPrice);
      case 'price_desc':
        return list.sort((a, b) => b.minPrice - a.minPrice);
      case 'newest':
        return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      case 'relevance':
      default:
        return list.sort((a, b) => {
          if (a.featured && !b.featured) return -1;
          if (!a.featured && b.featured) return 1;
          return 0;
        });
    }
  }
};
