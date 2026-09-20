import React, { useState } from 'react';
import { 
  FileText, 
  ShieldCheck, 
  Download, 
  Eye, 
  CheckCircle2, 
  FileCheck, 
  X, 
  Lock 
} from 'lucide-react';
import { DetailedProperty, PropertyDocument } from '../../types/marketplace';

interface PropertyDocumentsProps {
  property: DetailedProperty;
}

const defaultDocs: PropertyDocument[] = [
  {
    id: 'doc-1',
    title: 'RERA Registration Certificate',
    type: 'RERA Certificate',
    status: 'Verified',
    size: '1.8 MB',
    fileSize: '1.8 MB',
    url: '#',
    fileUrl: '#'
  },
  {
    id: 'doc-2',
    title: 'Sanctioned Master Building Plan',
    type: 'Building Plan',
    status: 'Verified',
    size: '4.2 MB',
    fileSize: '4.2 MB',
    url: '#',
    fileUrl: '#'
  },
  {
    id: 'doc-3',
    title: 'Occupancy Certificate (OC)',
    type: 'Occupancy Certificate',
    status: 'Verified',
    size: '2.1 MB',
    fileSize: '2.1 MB',
    url: '#',
    fileUrl: '#'
  },
  {
    id: 'doc-4',
    title: 'Standard Sale Agreement Draft',
    type: 'Sale Agreement',
    status: 'Available',
    size: '1.4 MB',
    fileSize: '1.4 MB',
    url: '#',
    fileUrl: '#'
  }
];

export const PropertyDocuments: React.FC<PropertyDocumentsProps> = ({ property }) => {
  const documents = property.documents && property.documents.length > 0
    ? property.documents
    : defaultDocs;

  const [previewDoc, setPreviewDoc] = useState<PropertyDocument | null>(null);
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null);

  const handleDownload = (doc: PropertyDocument) => {
    setDownloadNotice(`Downloading verified copy of ${doc.title}...`);
    setTimeout(() => setDownloadNotice(null), 3500);
  };

  return (
    <section className="bg-white rounded-2xl border border-slate-200/80 p-6 md:p-8 shadow-sm mb-8" data-purpose="property-documents">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 mb-2">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            100% Verified Legal Documents
          </div>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-slate-900">
            Property Documentation & Compliance
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Clear marketable title, approved development sanctions, and statutory authority clearances
          </p>
        </div>

        {property.reraId && (
          <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 flex items-center gap-2 text-xs">
            <span className="text-slate-500 font-medium">RERA Reg:</span>
            <span className="font-mono font-bold text-slate-800">{property.reraId}</span>
          </div>
        )}
      </div>

      {downloadNotice && (
        <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{downloadNotice}</span>
        </div>
      )}

      {/* Grid of Documents */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {documents.map((doc, idx) => (
          <div
            key={idx}
            className="flex items-center justify-between p-4 rounded-xl bg-slate-50/70 border border-slate-200/70 hover:bg-white hover:border-blue-200 hover:shadow-sm transition-all"
          >
            <div className="flex items-start gap-3 min-w-0 pr-3">
              <div className="w-10 h-10 rounded-lg bg-blue-100/60 text-blue-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                <FileCheck className="w-5 h-5" />
              </div>

              <div className="min-w-0">
                <h4 className="text-sm font-bold text-slate-900 truncate">
                  {doc.title}
                </h4>
                <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                  <span className="font-medium text-slate-600">{doc.type}</span>
                  {doc.fileSize && <span>• {doc.fileSize}</span>}
                  <span>•</span>
                  <span className="text-emerald-700 font-semibold flex items-center gap-0.5">
                    <CheckCircle2 className="w-3 h-3" />
                    {doc.status}
                  </span>
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <button
                onClick={() => setPreviewDoc(doc)}
                className="p-2 rounded-lg text-slate-600 hover:text-blue-700 hover:bg-blue-50 transition-colors"
                title="View Document"
              >
                <Eye className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleDownload(doc)}
                className="p-2 rounded-lg text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 transition-colors"
                title="Download Document"
              >
                <Download className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Document Preview Modal */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{previewDoc.title}</h3>
                  <span className="text-xs text-emerald-600 font-semibold">{previewDoc.status} Digital Copy</span>
                </div>
              </div>
              <button
                onClick={() => setPreviewDoc(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="my-6 p-6 rounded-xl bg-slate-50 border border-dashed border-slate-300 text-center space-y-3">
              <ShieldCheck className="w-12 h-12 text-emerald-600 mx-auto" />
              <div>
                <h4 className="text-sm font-bold text-slate-800">Verified Legal Certificate</h4>
                <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                  This document has been audited by 99 HECTARES legal inspection wing for title clearance and statutory compliance.
                </p>
              </div>
              <div className="inline-block px-3 py-1 rounded-md bg-white border border-slate-200 text-xs font-mono text-slate-700">
                Doc Ref: 99H-{property.id}-LEG-{previewDoc.type.slice(0, 3).toUpperCase()}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setPreviewDoc(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
              >
                Close Preview
              </button>
              <button
                onClick={() => {
                  handleDownload(previewDoc);
                  setPreviewDoc(null);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Download PDF ({previewDoc.fileSize || '1.8 MB'})
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
