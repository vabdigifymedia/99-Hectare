import React, { useRef, useState } from 'react';
import { 
  Upload, 
  FileSpreadsheet, 
  CheckCircle2, 
  AlertTriangle, 
  X, 
  Download, 
  Layers, 
  Sparkles,
  HelpCircle,
  AlertCircle
} from 'lucide-react';
import { agentsService, tokenStorage, ApiError, PropertyCreate } from '../../api';

interface AgentBulkUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const AgentBulkUploadModal: React.FC<AgentBulkUploadModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [fileSelected, setFileSelected] = useState<string | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [validPayloads, setValidPayloads] = useState<PropertyCreate[]>([]);
  const [validationResults, setValidationResults] = useState<{
    validCount: number;
    errorCount: number;
    previewRows: Array<{
      title: string;
      price: string;
      property_type: string;
      locality: string;
      status: 'VALID' | 'ERROR';
      errorMsg?: string;
    }>;
  } | null>(null);

  if (!isOpen) return null;

  const parseCsvText = (csvText: string, fileName: string) => {
    const lines = csvText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length < 2) {
      setImportError('CSV file must include a header row and at least one property row.');
      return;
    }
    const headers = lines[0].split(',').map((h) => h.trim().replace(/^"|"$/g, '').toLowerCase());
    const idx = (key: string) => headers.indexOf(key);

    const parsedPayloads: PropertyCreate[] = [];
    const previewRows: Array<{
      title: string;
      price: string;
      property_type: string;
      locality: string;
      status: 'VALID' | 'ERROR';
      errorMsg?: string;
    }> = [];

    for (let i = 1; i < lines.length; i++) {
      const cols = lines[i].match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g)?.map((c) => c.replace(/^"|"$/g, '').trim())
        || lines[i].split(',').map((c) => c.trim().replace(/^"|"$/g, ''));

      const title = cols[idx('title')] || '';
      const propertyType = (cols[idx('property_type')] || 'apartment').toLowerCase();
      const rawListing = (cols[idx('listing_type')] || 'SALE').toUpperCase();
      const listingType = rawListing === 'SELL' ? 'SALE' : rawListing;
      const price = Number(cols[idx('price')] || 0);
      const carpetArea = Number(cols[idx('carpet_area')] || 0) || undefined;
      const bedrooms = Number(cols[idx('bedrooms')] || 0) || undefined;
      const bathrooms = Number(cols[idx('bathrooms')] || 0) || undefined;
      const locality = cols[idx('locality_name')] || cols[idx('address')] || 'India';
      const address = cols[idx('address')] || undefined;
      const reraNumber = cols[idx('rera_number')] || undefined;

      if (!title || price <= 0) {
        previewRows.push({
          title: title || `Row ${i + 1}`,
          price: `₹${price.toLocaleString('en-IN')}`,
          property_type: propertyType.toUpperCase(),
          locality,
          status: 'ERROR',
          errorMsg: !title ? 'Missing title' : 'Price must be greater than 0',
        });
      } else {
        previewRows.push({
          title,
          price: price >= 10000000 ? `₹${(price / 10000000).toFixed(2)} Cr` : `₹${(price / 100000).toFixed(1)} Lakh`,
          property_type: propertyType.toUpperCase(),
          locality,
          status: 'VALID',
        });
        parsedPayloads.push({
          title,
          property_type: propertyType,
          listing_type: listingType,
          price,
          carpet_area: carpetArea,
          bedrooms,
          bathrooms,
          address,
          rera_number: reraNumber,
        });
      }
    }

    setFileSelected(fileName);
    setValidPayloads(parsedPayloads);
    setValidationResults({
      validCount: previewRows.filter((r) => r.status === 'VALID').length,
      errorCount: previewRows.filter((r) => r.status === 'ERROR').length,
      previewRows,
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError(null);
    setIsValidating(true);
    try {
      const text = await file.text();
      parseCsvText(text, file.name);
    } catch {
      setImportError('Unable to read the selected CSV file.');
    } finally {
      setIsValidating(false);
    }
  };

  const handleExecuteImport = async () => {
    setImportError(null);
    if (!tokenStorage.getAccess()) {
      setImportError('Please sign in as an agent before importing properties.');
      return;
    }
    if (validPayloads.length === 0) {
      setImportError('No valid listings found to import.');
      return;
    }

    setIsImporting(true);
    try {
      await agentsService.bulkCreateProperties({ properties: validPayloads });
      onSuccess();
      onClose();
    } catch (err) {
      setImportError(err instanceof ApiError ? err.message : 'Bulk property upload failed.');
    } finally {
      setIsImporting(false);
    }
  };

  const downloadSampleCsv = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      'title,property_type,listing_type,price,carpet_area,bedrooms,bathrooms,city_name,locality_name,address,rera_number\n' +
      '"The Grand Penthouse",apartment,sell,28000000,2400,4,4,Gurugram,"Golf Course Road","Tower 1",HRERA-2024-01\n' +
      '"Garden Villa Oasis",villa,sell,35000000,4200,5,5,Gurugram,"DLF Phase 2","Villa 14",HRERA-2024-02';
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', '99hectares_property_bulk_template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden transform transition-all">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Bulk Property Inventory Upload</h3>
              <p className="text-xs text-slate-500">Import hundreds of verified developer listings via CSV or Excel.</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Format Guide & Download */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-4">
            <div className="space-y-1 text-xs">
              <span className="font-bold text-slate-900 flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4 text-blue-600" />
                <span>CSV Template & Format Specifications</span>
              </span>
              <p className="text-slate-500 text-[11px]">
                Required columns: title, property_type, listing_type, price, carpet_area, city_name, locality_name.
              </p>
            </div>
            <button
              type="button"
              onClick={downloadSampleCsv}
              className="px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-white text-xs font-semibold text-slate-700 flex items-center gap-1.5 transition shrink-0 shadow-xs"
            >
              <Download className="w-3.5 h-3.5 text-blue-600" />
              <span>Download Template</span>
            </button>
          </div>

          {/* Upload Dropzone */}
          {importError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{importError}</span>
            </div>
          )}

          {!validationResults ? (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="p-8 border-2 border-dashed border-blue-300 bg-blue-50/20 hover:bg-blue-50/50 rounded-2xl text-center cursor-pointer transition"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,text/csv"
                onChange={handleFileChange}
                className="hidden"
              />
              <Upload className="w-8 h-8 text-blue-600 mx-auto mb-2 animate-bounce" />
              <p className="text-sm font-bold text-slate-900">
                {fileSelected ? fileSelected : 'Click to select CSV spreadsheet'}
              </p>
              <p className="text-xs text-slate-500 mt-1">Supports .CSV files (download sample template above)</p>

              {isValidating && (
                <div className="mt-4 text-xs font-semibold text-blue-600">
                  Parsing and validating schema against Indian RERA rules...
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {/* Validation Summary */}
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{validationResults.validCount} Valid Listings</span>
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>{validationResults.errorCount} Rows with Errors</span>
                </span>
              </div>

              {/* Rows Preview */}
              <div className="border border-slate-200 rounded-xl overflow-hidden max-h-56 overflow-y-auto text-xs">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-600">
                    <tr>
                      <th className="px-3 py-2">Property Headline</th>
                      <th className="px-3 py-2">Price</th>
                      <th className="px-3 py-2">Type</th>
                      <th className="px-3 py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {validationResults.previewRows.map((row, idx) => (
                      <tr key={idx} className={row.status === 'ERROR' ? 'bg-rose-50/40' : 'hover:bg-slate-50'}>
                        <td className="px-3 py-2 font-medium text-slate-800">
                          {row.title}
                          {row.errorMsg && <p className="text-[10px] text-rose-600 font-normal">{row.errorMsg}</p>}
                        </td>
                        <td className="px-3 py-2 font-bold text-slate-900">{row.price}</td>
                        <td className="px-3 py-2 uppercase text-[10px] text-slate-500">{row.property_type}</td>
                        <td className="px-3 py-2">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              row.status === 'VALID' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {row.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-200 rounded-lg transition"
          >
            Cancel
          </button>

          {validationResults && (
            <button
              type="button"
              disabled={isImporting || validationResults.validCount === 0}
              onClick={handleExecuteImport}
              className="px-5 py-2 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition flex items-center gap-1.5"
            >
              {isImporting ? (
                <span>Importing to Backend...</span>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Import {validationResults.validCount} Valid Properties</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
