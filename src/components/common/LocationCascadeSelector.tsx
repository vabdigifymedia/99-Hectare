import React, { useState, useEffect } from 'react';
import { MapPin } from 'lucide-react';
import { locationsService } from '../../api';
import type {
  CountryResponse,
  StateResponse,
  CityResponse,
  LocalityResponse,
  SubLocalityResponse,
} from '../../api/types';

interface LocationCascadeSelectorProps {
  countryId?: number;
  stateId?: number;
  cityId?: number;
  localityId?: number;
  subLocalityId?: number;
  onChange: (locations: {
    countryId?: number;
    stateId?: number;
    cityId?: number;
    localityId?: number;
    subLocalityId?: number;
    countryName?: string;
    stateName?: string;
    cityName?: string;
    localityName?: string;
    subLocalityName?: string;
  }) => void;
  required?: boolean;
}

export const LocationCascadeSelector: React.FC<LocationCascadeSelectorProps> = ({
  countryId = 1,
  stateId = 1,
  cityId = 1,
  localityId,
  subLocalityId,
  onChange,
  required = true,
}) => {
  const [countries, setCountries] = useState<CountryResponse[]>([]);
  const [states, setStates] = useState<StateResponse[]>([]);
  const [cities, setCities] = useState<CityResponse[]>([]);
  const [localities, setLocalities] = useState<LocalityResponse[]>([]);
  const [subLocalities, setSubLocalities] = useState<SubLocalityResponse[]>([]);

  useEffect(() => {
    Promise.all([
      locationsService.listCountries().catch(() => null),
      locationsService.listStates().catch(() => null),
      locationsService.listCities().catch(() => null),
      locationsService.listLocalities().catch(() => null),
      locationsService.listSubLocalities().catch(() => null),
    ]).then(([cRes, sRes, ciRes, lRes, slRes]) => {
      if (cRes?.data) setCountries(cRes.data);
      if (sRes?.data) setStates(sRes.data);
      if (ciRes?.data) setCities(ciRes.data);
      if (lRes?.data) setLocalities(lRes.data);
      if (slRes?.data) setSubLocalities(slRes.data);
    });
  }, []);

  const filteredStates = states.filter((s) => s.country_id === countryId);
  const filteredCities = cities.filter((c) => c.state_id === stateId);
  const filteredLocalities = localities.filter((l) => l.city_id === cityId);
  const filteredSubLocalities = subLocalities.filter((sl) => sl.locality_id === localityId);

  const handleCountryChange = (cId: number) => {
    const nextStates = states.filter((s) => s.country_id === cId);
    const nextStateId = nextStates[0]?.id;
    const nextCities = cities.filter((c) => c.state_id === nextStateId);
    const nextCityId = nextCities[0]?.id;
    const nextLocalities = localities.filter((l) => l.city_id === nextCityId);
    const nextLocId = nextLocalities[0]?.id;

    onChange({
      countryId: cId,
      stateId: nextStateId,
      cityId: nextCityId,
      localityId: nextLocId,
      subLocalityId: undefined,
      countryName: countries.find((c) => c.id === cId)?.name,
      stateName: nextStates[0]?.name,
      cityName: nextCities[0]?.name,
      localityName: nextLocalities[0]?.name,
    });
  };

  const handleStateChange = (sId: number) => {
    const nextCities = cities.filter((c) => c.state_id === sId);
    const nextCityId = nextCities[0]?.id;
    const nextLocalities = localities.filter((l) => l.city_id === nextCityId);
    const nextLocId = nextLocalities[0]?.id;

    onChange({
      countryId,
      stateId: sId,
      cityId: nextCityId,
      localityId: nextLocId,
      subLocalityId: undefined,
      countryName: countries.find((c) => c.id === countryId)?.name,
      stateName: states.find((s) => s.id === sId)?.name,
      cityName: nextCities[0]?.name,
      localityName: nextLocalities[0]?.name,
    });
  };

  const handleCityChange = (cId: number) => {
    const nextLocalities = localities.filter((l) => l.city_id === cId);
    const nextLocId = nextLocalities[0]?.id;

    onChange({
      countryId,
      stateId,
      cityId: cId,
      localityId: nextLocId,
      subLocalityId: undefined,
      countryName: countries.find((c) => c.id === countryId)?.name,
      stateName: states.find((s) => s.id === stateId)?.name,
      cityName: cities.find((c) => c.id === cId)?.name,
      localityName: nextLocalities[0]?.name,
    });
  };

  const handleLocalityChange = (locId: number) => {
    const nextSubs = subLocalities.filter((sl) => sl.locality_id === locId);
    onChange({
      countryId,
      stateId,
      cityId,
      localityId: locId,
      subLocalityId: nextSubs[0]?.id,
      countryName: countries.find((c) => c.id === countryId)?.name,
      stateName: states.find((s) => s.id === stateId)?.name,
      cityName: cities.find((c) => c.id === cityId)?.name,
      localityName: localities.find((l) => l.id === locId)?.name,
      subLocalityName: nextSubs[0]?.name,
    });
  };

  const handleSubLocalityChange = (slId: number) => {
    onChange({
      countryId,
      stateId,
      cityId,
      localityId,
      subLocalityId: slId,
      countryName: countries.find((c) => c.id === countryId)?.name,
      stateName: states.find((s) => s.id === stateId)?.name,
      cityName: cities.find((c) => c.id === cityId)?.name,
      localityName: localities.find((l) => l.id === localityId)?.name,
      subLocalityName: subLocalities.find((sl) => sl.id === slId)?.name,
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 mb-1">
        <MapPin className="w-4 h-4 text-blue-600" />
        <span>Location Hierarchy (Cascaded Selection)</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Country */}
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Country {required && <span className="text-rose-500">*</span>}
          </label>
          <select
            value={countryId}
            onChange={(e) => handleCountryChange(Number(e.target.value))}
            className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {countries.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.phone_code})
              </option>
            ))}
          </select>
        </div>

        {/* State */}
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            State / Region {required && <span className="text-rose-500">*</span>}
          </label>
          <select
            value={stateId}
            onChange={(e) => handleStateChange(Number(e.target.value))}
            className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {filteredStates.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.state_code})
              </option>
            ))}
          </select>
        </div>

        {/* City */}
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            City {required && <span className="text-rose-500">*</span>}
          </label>
          <select
            value={cityId}
            onChange={(e) => handleCityChange(Number(e.target.value))}
            className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {filteredCities.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        {/* Locality */}
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Locality / Sector {required && <span className="text-rose-500">*</span>}
          </label>
          <select
            value={localityId || ''}
            onChange={(e) => handleLocalityChange(Number(e.target.value))}
            className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select Locality / Sector</option>
            {filteredLocalities.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name} - {l.pincode}
              </option>
            ))}
          </select>
        </div>

        {/* Sub-locality */}
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Sub-Locality / Pocket / Block (Optional)
          </label>
          <select
            value={subLocalityId || ''}
            onChange={(e) => handleSubLocalityChange(Number(e.target.value))}
            className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={filteredSubLocalities.length === 0}
          >
            <option value="">
              {filteredSubLocalities.length === 0 ? 'No specific pocket' : 'Select Pocket / Phase'}
            </option>
            {filteredSubLocalities.map((sl) => (
              <option key={sl.id} value={sl.id}>
                {sl.name}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};
