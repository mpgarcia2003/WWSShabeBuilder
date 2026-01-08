import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Sparkles, Loader2, Tag, ZoomIn, X, Ruler, Layers, Check, ArrowRight, ImageOff, ShieldCheck } from 'lucide-react';
import { Fabric, ShadeConfig, RoomAnalysis } from '../types';
import { getFabricUrl, getGridPrice } from '../constants';

interface FabricSuggestionsProps {
  loading: boolean;
  fabrics: Fabric[];
  onSelect: (fabric: Fabric) => void;
  selectedId?: string;
  title?: string;
  width: number;
  height: number;
  widthFraction: string;
  heightFraction: string;
  onAddSwatch: (fabric: Fabric) => void;
  requestedSwatches: string[];
  config?: ShadeConfig; 
  analysis?: RoomAnalysis;
}

const FabricSuggestions: React.FC<FabricSuggestionsProps> = ({ 
  loading, 
  fabrics, 
  onSelect,
  selectedId,
  title,
  width,
  height,
  widthFraction,
  heightFraction,
  onAddSwatch,
  requestedSwatches,
  config,
  analysis
}) => {
  const [inspectedFabric, setInspectedFabric] = useState<Fabric | null>(null);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  
  const getTotalDimension = (val: number, frac: string) => {
    if (!frac || frac === '0') return val;
    try {
       if(frac.includes('/')) {
          const [n, d] = frac.split('/').map(Number);
          return val + (n / d);
       }
       return val + Number(frac);
    } catch {
       return val;
    }
  };

  const totalW = getTotalDimension(width, widthFraction);
  const totalH = getTotalDimension(height, heightFraction);

  const handleConfirmSelect = (fabric: Fabric) => {
    onSelect(fabric);
    setInspectedFabric(null);
  };

  if (loading) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center animate-pulse p-8">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mb-4" />
        <h3 className="text-indigo-900 font-semibold">Analyzing Room Aesthetics...</h3>
        <p className="text-sm text-gray-500 mt-2">Matching actual product data to your lighting conditions.</p>
      </div>
    );
  }

  if (fabrics.length === 0) {
     return (
        <div className="h-full flex flex-col items-center justify-center text-gray-400 p-8">
           <p>No fabrics found matching those criteria.</p>
        </div>
     )
  }

  return (
    <>
      {analysis && (
          <div className="mb-4 bg-indigo-50 border border-indigo-100 p-3 rounded-lg animate-in fade-in slide-in-from-top-2">
              <div className="flex items-start gap-2">
                  <Sparkles size={16} className="text-indigo-600 mt-0.5 shrink-0" />
                  <div>
                      <h4 className="text-xs font-bold text-indigo-900 uppercase tracking-wide mb-1">
                          AI Recommendations
                      </h4>
                      <p className="text-xs text-indigo-700 leading-relaxed">
                          Best matches for your <strong>{analysis.style}</strong> space.
                      </p>
                  </div>
              </div>
          </div>
      )}

      <div className="w-full">
        <div className="grid grid-cols-4 gap-3 pb-8">
          {fabrics.map((fabric) => {
            const isSwatchAdded = requestedSwatches.includes(fabric.id);
            const hasError = imgErrors[fabric.id];
            const isSelected = selectedId === fabric.id;

            return (
              <div 
                key={fabric.id} 
                className="flex flex-col group animate-in fade-in zoom-in-95 duration-300"
              >
                 <button
                  onClick={() => onSelect(fabric)}
                  className={`w-full aspect-square rounded overflow-hidden bg-gray-50 border relative transition-all ${
                    isSelected ? 'ring-2 ring-slate-900 border-transparent shadow-lg scale-[1.02]' : 'border-gray-200 hover:border-slate-400'
                  }`}
                >
                    {!hasError ? (
                        <img 
                            src={getFabricUrl(fabric.cloudinaryId, 'thumb')} 
                            alt={fabric.name}
                            onError={() => setImgErrors(prev => ({...prev, [fabric.id]: true}))}
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-gray-300 gap-1">
                            <ImageOff size={16} />
                        </div>
                    )}
                    
                    <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                            onClick={(e) => { e.stopPropagation(); setInspectedFabric(fabric); }}
                            className="bg-white/90 p-1 rounded-full shadow hover:bg-slate-900 hover:text-white transition-colors"
                        >
                            <ZoomIn size={12} />
                        </button>
                    </div>

                    {isSelected && (
                        <div className="absolute bottom-1 right-1 bg-slate-900 text-white p-1 rounded-full">
                            <Check size={10} />
                        </div>
                    )}
                </button>
                
                <div className="mt-1.5 space-y-1">
                    <div className="text-[9px] font-bold text-slate-800 truncate leading-tight uppercase tracking-tight">
                        {fabric.name.split(' ').slice(-1)}
                    </div>
                    <button 
                        onClick={(e) => { e.stopPropagation(); onAddSwatch(fabric); }}
                        disabled={isSwatchAdded}
                        className={`w-full py-1 text-[8px] font-black uppercase tracking-widest rounded transition-all ${
                            isSwatchAdded 
                            ? 'bg-green-100 text-green-700' 
                            : 'bg-gray-200 text-gray-600 hover:bg-slate-900 hover:text-white'
                        }`}
                    >
                        {isSwatchAdded ? 'Added' : 'Free Swatch'}
                    </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* INSPECTOR MODAL */}
      {inspectedFabric && createPortal(
        <div 
            className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300"
            onClick={() => setInspectedFabric(null)}
        >
          <div 
            className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">{inspectedFabric.name}</h2>
                <div className="flex items-center gap-2 text-sm text-slate-500 font-medium mt-1">
                   <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-xs uppercase tracking-wide font-bold">{inspectedFabric.category}</span>
                   <span className="w-1 h-1 rounded-full bg-gray-300" />
                   <span>Price Group {inspectedFabric.priceGroup}</span>
                </div>
              </div>
              <button onClick={() => setInspectedFabric(null)} className="p-3 hover:bg-gray-100 rounded-full transition-colors">
                <X size={24} className="text-slate-400" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 bg-gray-50/50">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 h-full">
                <div className="flex flex-col gap-3">
                  <div className="rounded-2xl shadow-inner border border-gray-200 overflow-hidden bg-white relative group min-h-[350px]">
                    <img 
                      src={getFabricUrl(inspectedFabric.cloudinaryId, 'texture')} 
                      alt="Macro texture" 
                      className="w-full h-full object-cover transition-transform duration-1000 hover:scale-150 origin-center"
                    />
                  </div>
                </div>
                <div className="flex flex-col gap-3">
                  <div className="rounded-2xl shadow-inner border border-gray-200 overflow-hidden bg-white relative min-h-[350px]">
                    <img src={getFabricUrl(inspectedFabric.cloudinaryId, 'thumb')} alt="Fabric Context" className="w-full h-full object-cover"/>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="p-6 border-t border-gray-100 bg-white flex flex-col sm:flex-row justify-end gap-3">
               <button 
                  onClick={() => handleConfirmSelect(inspectedFabric)}
                  className="px-8 py-3 bg-slate-900 text-white font-bold rounded-xl text-sm hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 flex items-center justify-center gap-2 group"
               >
                  Use This Fabric <ArrowRight size={18} />
               </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
};

export default FabricSuggestions;