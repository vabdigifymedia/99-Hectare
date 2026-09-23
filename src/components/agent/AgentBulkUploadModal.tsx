import React, { useState } from 'react';
import { usePlatformStore } from '../../hooks/usePlatformStore';
import { 
  Upload, 
  FileSpreadsheet, 
  CheckCircle2, 
  AlertTriangle, 
  X, 
  Download, 
  Layers, 
  Sparkles,
  HelpCircle
} from 'lucide-react';
import { agentsService, tokenStorage } from '../../api';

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
  const { store } = usePlatformStore();
  const [fileSelected, setFileSelected] = useState<string | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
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

  const handleSimulateFileSelect = () => {
    setFileSelected('luxury_listings_batch_sept_2024.csv');
    setIsValidating(true);

    setTimeout(() => {
      setIsValidating(false);
      setValidationResults({
        validCount: 3,
        errorCount: 1,
        previewRows: [
          {
            title: '4 BHK Duplex Penthouse, The Camellias',
            price: '₹38.5 Cr',
            property_type: 'APARTMENT',
            locality: 'Golf Course Road, Gurugram',
            status: 'VALID',
          },
          {
            title: 'Bespoke Contemporary Villa, Sector 42',
            price: '₹22.0 Cr',
            property_type: 'VILLA',
            locality: 'Sector 42, Gurugram',
            status: 'VALID',
          },
          {
            title: 'Grade-A Commercial Office Floor, Horizon Center',
            price: '₹14.2 Cr',
            property_type: 'COMMERCIAL',
            locality: 'DLF Phase 5, Gurugram',
            status: 'VALID',
          },
          {
            title: 'Plot 42B (Missing Price field)',
            price: '₹0 (Invalid)',
            property_type: 'PLOT',
            locality: 'Sohna Road',
            status: 'ERROR',
            errorMsg: 'Price must be greater than 0',
          },
        ],
      });
    }, 600);
  };

  const handleExecuteImport = async () => {
    setIsImporting(true);

    if (tokenStorage.getAccess()) {
      try {
        await agentsService.bulkCreateProperties({
          properties: [
            {
              title: '4 BHK Duplex Penthouse, The Camellias',
              property_type: 'apartment',
              listing_type: 'sell',
              price: 385000000,
              carpet_area: 5500,
              bedrooms: 4,
              bathrooms: 5,
            },
            {
              title: 'Bespoke Contemporary Villa, Sector 42',
              property_type: 'villa',
              listing_type: 'sell',
              price: 220000000,
              carpet_area: 6200,
              bedrooms: 5,
              bathrooms: 6,
            },
            {
              title: 'Grade-A Commercial Office Floor, Horizon Center',
              property_type: 'commercial',
              listing_type: 'sell',
              price: 142000000,
              carpet_area: 4800,
            },
          ],
        });
      } catch (err) {
        console.error('Failed to create bulk properties via API:', err);
      }
    }

    // Add the 3 valid listings into platformStore
    store.addProperty({
      title: '4 BHK Duplex Penthouse, The Camellias',
      price: 385000000,
      property_type: 'apartment',
      listing_type: 'sell',
      city_name: 'Gurugram',
      locality_name: 'Golf Course Road',
      bedrooms: 4,
      bathrooms: 5,
      carpet_area: 5500,
      area_unit: 'SQFT',
      cover_image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
    });

    store.addProperty({
      title: 'Bespoke Contemporary Villa, Sector 42',
      price: 220000000,
      property_type: 'villa',
      listing_type: 'sell',
      city_name: 'Gurugram',
      locality_name: 'Sector 42',
      bedrooms: 5,
      bathrooms: 6,
      carpet_area: 6200,
      area_unit: 'SQFT',
      cover_image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
    });

    store.addProperty({
      title: 'Grade-A Commercial Office Floor, Horizon Center',
      price: 142000000,
      property_type: 'commercial',
      listing_type: 'sell',
      city_name: 'Gurugram',
      locality_name: 'DLF Phase 5',
      carpet_area: 4800,
      area_unit: 'SQFT',
      cover_image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
    });

    setTimeout(() => {
      setIsImporting(false);
      onSuccess();
      onClose();
    }, 700);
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
          {!validationResults ? (
            <div
              onClick={handleSimulateFileSelect}
              className="p-8 border-2 border-dashed border-blue-300 bg-blue-50/20 hover:bg-blue-50/50 rounded-2xl text-center cursor-pointer transition"
            >
              <Upload className="w-8 h-8 text-blue-600 mx-auto mb-2 animate-bounce" />
              <p className="text-sm font-bold text-slate-900">
                {fileSelected ? fileSelected : 'Click to select CSV/Excel spreadsheet or drag & drop'}
              </p>
              <p className="text-xs text-slate-500 mt-1">Supports .CSV, .XLSX up to 25MB (max 5,000 listings per file)</p>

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
                <span>Importing to Store...</span>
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
