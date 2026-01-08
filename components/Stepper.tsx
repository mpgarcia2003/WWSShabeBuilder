import React, { useState, useEffect } from 'react';
import { Plus, X, Info, Search, MapPin, ShieldCheck, User, Check, ArrowRight, Settings, Battery, Zap, Smartphone, Ruler, HelpCircle, Layout, Sidebar, Layers, Wifi, Tablet, Monitor, UserCheck, Star, ClipboardCheck, CheckCircle } from 'lucide-react';
import { ShadeConfig, ShapeType, Fabric, RoomAnalysis } from '../types';
import { STEPS, FRACTIONS, getInstallerForZip, SHAPE_CONFIGS, VALANCE_OPTIONS, SIDE_CHANNEL_OPTIONS } from '../constants';
import { trackEvent } from '../utils/analytics';
import FabricSuggestions from './FabricSuggestions';
import { useLanguage } from '../LanguageContext';

interface StepperProps {
  openStep: number | null;
  setOpenStep: (step: number | null) => void;
  config: ShadeConfig;
  setConfig: (config: ShadeConfig) => void;
  activeFabricName?: string;
  onBrowseFabrics: () => void;
  fabrics: Fabric[];
  loadingFabrics: boolean;
  onSelectFabric: (fabric: Fabric) => void;
  onAddSwatch: (fabric: Fabric) => void;
  requestedSwatches: string[];
  analysis?: RoomAnalysis;
}

const Stepper: React.FC<StepperProps> = ({ 
  openStep, 
  setOpenStep, 
  config, 
  setConfig,
  activeFabricName,
  fabrics,
  loadingFabrics,
  onSelectFabric,
  onAddSwatch,
  requestedSwatches,
  analysis
}) => {
  const { t } = useLanguage();

  useEffect(() => {
    if (config.shape !== 'Standard' && config.controlType === 'Metal Chain') {
      setConfig({ ...config, controlType: 'Motorized' });
    }
  }, [config.shape]);

  const handleToggle = (index: number) => {
    setOpenStep(openStep === index ? null : index);
  };

  const handleNextStep = (currentIndex: number) => {
    if (currentIndex < STEPS.length - 1) {
      setOpenStep(currentIndex + 1);
      // Ensure the newly opened step is scrolled into view
      setTimeout(() => {
        const nextElement = document.getElementById(`step-container-${currentIndex + 1}`);
        if (nextElement) {
          nextElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
    } else {
      setOpenStep(null);
    }
  };

  const updateConfig = <K extends keyof ShadeConfig>(key: K, value: ShadeConfig[K]) => {
    setConfig({ ...config, [key]: value });
  };

  const handleMeasurementChange = (key: string, value: number) => {
    if (key === 'width' || key === 'height') {
      updateConfig(key as 'width' | 'height', value);
    } else {
      const newDims = { ...(config.customDims || {}), [key]: value };
      setConfig({ ...config, customDims: newDims });
    }
  };

  const handleFractionChange = (key: string, fraction: string) => {
    if (key === 'width' || key === 'height') {
      updateConfig(key === 'width' ? 'widthFraction' : 'heightFraction', fraction);
    } else {
      const newFracs = { ...(config.customFracs || {}), [key]: fraction };
      setConfig({ ...config, customFracs: newFracs });
    }
  };

  const handleZipChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    const cleaned = val.replace(/\D/g, '').substring(0, 5);
    const updatedConfig = { ...config, zipCode: cleaned };
    if (cleaned.length === 5) {
      updatedConfig.installer = getInstallerForZip(cleaned);
    } else {
      updatedConfig.installer = null;
    }
    setConfig(updatedConfig);
  };

  const getStepSummary = (index: number) => {
    switch (index) {
      case 0: return config.shape;
      case 1: return config.shadeType || "All Fabrics";
      case 2: return config.installer ? "Pro Service" : (config.width > 0 ? `${config.width}" x ${config.height}"` : "Dimensions");
      case 3: return activeFabricName || "Select Material";
      case 4: return config.mountType;
      case 5: return config.controlType;
      case 6: return `${VALANCE_OPTIONS.find(v => v.id === config.valanceType)?.label || 'No Valance'}`;
      case 7: return config.quantity.toString();
      default: return "Select";
    }
  };

  const shapeData = SHAPE_CONFIGS[config.shape as ShapeType] || SHAPE_CONFIGS.Standard;

  return (
    <div className="flex flex-col gap-4 mb-24">
      {STEPS.map((stepLabelKey, index) => {
        const isOpen = openStep === index;
        const summaryText = getStepSummary(index);
        const translatedLabel = t(stepLabelKey);

        return (
          <div key={index} id={`step-container-${index}`} className={`border transition-all duration-200 rounded-xl overflow-hidden shadow-sm ${isOpen ? 'border-slate-800 ring-1 ring-slate-800 bg-white' : 'border-gray-300 bg-white'}`}>
            <button onClick={() => handleToggle(index)} className="w-full flex items-center justify-between p-4 min-h-[64px] hover:bg-gray-50 transition-colors">
              <div className="flex items-center gap-3">
                <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wider ${isOpen ? 'bg-slate-800 text-white' : 'bg-gray-100 text-slate-500'}`}>Step {index + 1}</span>
                <span className="text-sm font-bold text-slate-900">{translatedLabel}</span>
              </div>
              <div className="flex items-center gap-2 text-right">
                <span className="text-xs font-bold text-indigo-600">{summaryText}</span>
              </div>
            </button>

            {isOpen && (
              <div className="flex flex-col relative">
                <div className="p-4 pt-0 border-t border-gray-100 animate-in fade-in">
                  <div className="pt-4 pb-20">
                    
                    {index === 0 && (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                            {Object.keys(SHAPE_CONFIGS).map((shapeKey) => (
                                  <button key={shapeKey} onClick={() => updateConfig('shape', shapeKey as ShapeType)} className={`flex flex-col items-center p-3 rounded-lg border-2 transition-all ${config.shape === shapeKey ? 'border-slate-800 bg-slate-50' : 'border-gray-100 hover:border-gray-200'}`}>
                                      <img src={SHAPE_CONFIGS[shapeKey as ShapeType].mask} className="w-10 h-10 object-contain mb-2" />
                                      <span className="text-[10px] font-bold text-center leading-tight">{SHAPE_CONFIGS[shapeKey as ShapeType].label}</span>
                                  </button>
                            ))}
                        </div>
                    )}

                    {index === 1 && (
                      <div className="space-y-4">
                          <div className="grid grid-cols-2 gap-3">
                              {['Light Filtering', 'Blackout'].map(type => (
                              <button key={type} onClick={() => updateConfig('shadeType', type)} className={`p-4 border rounded-lg font-bold text-sm ${config.shadeType === type ? 'border-slate-800 bg-slate-50' : 'border-gray-200 hover:bg-gray-50'}`}>{type}</button>
                              ))}
                          </div>
                          <button 
                              onClick={() => updateConfig('shadeType', '')} 
                              className={`w-full p-3 border rounded-lg font-bold text-xs flex items-center justify-center gap-2 transition-colors ${config.shadeType === '' ? 'border-slate-800 bg-slate-50' : 'border-gray-200 text-slate-500 hover:bg-gray-50'}`}
                          >
                              <Layers size={14} /> Show All Fabrics
                          </button>
                      </div>
                    )}

                    {index === 2 && (
                      <div className="space-y-6">
                          <div className="flex p-1 bg-gray-100 rounded-xl">
                              <button 
                                  onClick={() => updateConfig('isMeasurementOnly', false)}
                                  className={`flex-1 py-3 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${!config.isMeasurementOnly ? 'bg-white shadow text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
                              >
                                  <Ruler size={14} /> DIY Measure
                              </button>
                              <button 
                                  onClick={() => updateConfig('isMeasurementOnly', true)}
                                  className={`flex-1 py-3 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${config.isMeasurementOnly ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
                              >
                                  <UserCheck size={14} /> Full Pro Service
                              </button>
                          </div>

                          {!config.isMeasurementOnly ? (
                              <div className="space-y-6 animate-in slide-in-from-left-4 duration-300">
                                  <div className="bg-slate-50 p-4 rounded-xl flex flex-col items-center gap-4 border border-slate-200 shadow-inner">
                                      <img src={shapeData.diagram} className="max-h-40 object-contain" alt="Shape Diagram" />
                                  </div>
                                  
                                  <div className="space-y-4">
                                      {shapeData.inputs.map((input) => {
                                          const currentVal = (input.key === 'width' || input.key === 'height') 
                                              ? config[input.key as 'width' | 'height'] 
                                              : (config.customDims?.[input.key] || 0);
                                          const currentFrac = (input.key === 'width' || input.key === 'height')
                                              ? config[input.key === 'width' ? 'widthFraction' : 'heightFraction']
                                              : (config.customFracs?.[input.key] || '0');
                                          return (
                                              <div key={input.key} className="bg-white border border-gray-100 rounded-lg p-3 shadow-sm">
                                                  <label className="text-[10px] font-black uppercase text-slate-400 block mb-2 tracking-widest">{input.label}</label>
                                                  <div className="flex gap-2">
                                                      <div className="flex-1 relative">
                                                          <input type="number" value={currentVal || ''} onChange={e => handleMeasurementChange(input.key, Number(e.target.value))} className="w-full border border-gray-200 p-2 rounded-md focus:ring-1 focus:ring-slate-800 outline-none text-sm font-bold" placeholder="0"/>
                                                          <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-gray-400 pointer-events-none">IN</span>
                                                      </div>
                                                      <div className="w-24">
                                                          <select value={currentFrac} onChange={e => handleFractionChange(input.key, e.target.value)} className="w-full border border-gray-200 p-2 rounded-md focus:ring-1 focus:ring-slate-800 outline-none text-sm bg-gray-50 font-medium">
                                                              {FRACTIONS.map(f => <option key={f} value={f}>{f === '0' ? 'None' : f}</option>)}
                                                          </select>
                                                      </div>
                                                  </div>
                                              </div>
                                          );
                                      })}
                                  </div>

                                  <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-5">
                                      <h3 className="text-xs font-black text-indigo-900 uppercase tracking-widest mb-4 flex items-center gap-2">
                                          <ShieldCheck size={16} /> Optional: Pro Verification & Install
                                      </h3>
                                      <p className="text-[11px] text-indigo-700 mb-4 leading-tight">
                                          Insert your measurements above, then hire a pro to visit and verify them before production for a 100% Fit Guarantee.
                                      </p>
                                      <div className="relative mb-4">
                                          <input type="text" maxLength={5} value={config.zipCode} onChange={handleZipChange} placeholder="Enter Zip to see Pro rates" className="w-full border-2 border-indigo-100 p-3 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-sm shadow-sm" />
                                          <div className="absolute right-3 top-1/2 -translate-y-1/2"><Search size={18} className="text-indigo-300" /></div>
                                      </div>
                                      {config.installer && (
                                          <div className="bg-white rounded-xl p-4 shadow-xl border border-indigo-50 animate-in zoom-in-95">
                                              <div className="flex items-center gap-3 mb-4">
                                                  <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center text-white font-black text-sm shrink-0">{config.installer.name.charAt(0)}</div>
                                                  <div className="flex-1">
                                                      <h4 className="font-bold text-slate-900 text-sm">{config.installer.name}</h4>
                                                      <div className="flex items-center gap-2 text-[10px]">
                                                          <span className="flex items-center gap-0.5 text-yellow-500 font-bold"><Star size={10} fill="currentColor" /> {config.installer.rating}</span>
                                                          <span className="text-slate-400 uppercase tracking-tighter">{config.installer.experienceYears}yr Pro</span>
                                                      </div>
                                                  </div>
                                              </div>
                                              <div className="space-y-2 border-t border-gray-50 pt-3">
                                                  <div className="flex justify-between items-center bg-slate-50 p-2 rounded-lg">
                                                      <div className="text-[10px] font-bold text-slate-500 uppercase">Verification Visit</div>
                                                      <div className="font-black text-slate-900">${config.installer.fees.measure.toFixed(2)}</div>
                                                  </div>
                                                  <div className="flex justify-between items-center bg-slate-50 p-2 rounded-lg">
                                                      <div className="text-[10px] font-bold text-slate-500 uppercase">Install Rate</div>
                                                      <div className="font-black text-slate-900">${config.installer.fees.installPerUnit.toFixed(2)}/unit</div>
                                                  </div>
                                                  <div className="grid grid-cols-2 gap-2 mt-3">
                                                      <button onClick={() => updateConfig('measureService', !config.measureService)} className={`py-3 rounded-lg text-[9px] font-black uppercase tracking-widest border-2 transition-all flex items-center justify-center gap-1 ${config.measureService ? 'bg-indigo-600 text-white border-indigo-600 shadow-md' : 'bg-white text-slate-400 border-gray-100 hover:border-gray-200'}`}>
                                                          {config.measureService && <Check size={10}/>} {config.measureService ? 'Verify Added' : 'Add Pro Check'}
                                                      </button>
                                                      <button onClick={() => updateConfig('installService', !config.installService)} className={`py-3 rounded-lg text-[9px] font-black uppercase tracking-widest border-2 transition-all flex items-center justify-center gap-1 ${config.installService ? 'bg-indigo-600 text-white border-indigo-600 shadow-md' : 'bg-white text-slate-400 border-gray-100 hover:border-gray-200'}`}>
                                                          {config.installService && <Check size={10}/>} {config.installService ? 'Install Added' : 'Add Pro Install'}
                                                      </button>
                                                  </div>
                                              </div>
                                          </div>
                                      )}
                                  </div>
                              </div>
                          ) : (
                              <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
                                  <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-6">
                                      <h3 className="text-sm font-black text-indigo-900 uppercase tracking-widest mb-4 flex items-center gap-2"><MapPin size={16} /> Service Area</h3>
                                      <div className="relative mb-6">
                                          <input type="text" inputMode="numeric" pattern="[0-9]*" maxLength={5} value={config.zipCode} onChange={handleZipChange} placeholder="Enter your Zip Code" className="w-full border-2 border-indigo-200 p-4 rounded-xl focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none font-bold text-lg shadow-sm placeholder:text-indigo-300" />
                                          <div className="absolute right-4 top-1/2 -translate-y-1/2 text-indigo-400">{config.installer ? <CheckCircle size={24} className="text-green-500" /> : <Search size={24} />}</div>
                                      </div>
                                      {config.installer ? (
                                          <div className="bg-white rounded-2xl p-5 shadow-xl border border-white animate-in zoom-in-95">
                                              <div className="flex items-center gap-4 mb-5 pb-5 border-b border-gray-50">
                                                  <div className="w-14 h-14 bg-indigo-600 rounded-full flex items-center justify-center text-white font-black text-xl shadow-lg shrink-0">{config.installer.name.charAt(0)}</div>
                                                  <div className="flex-1 min-w-0">
                                                      <div className="flex items-center gap-2">
                                                          <h4 className="font-black text-slate-900 text-lg truncate">{config.installer.name}</h4>
                                                          <ShieldCheck size={18} className="text-green-500 shrink-0" />
                                                      </div>
                                                      <div className="flex items-center gap-3 mt-1">
                                                          <span className="flex items-center gap-0.5 text-yellow-500 font-black text-xs"><Star size={14} fill="currentColor" /> {config.installer.rating}</span>
                                                          <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                                                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{config.installer.experienceYears} Years Exp.</span>
                                                      </div>
                                                  </div>
                                              </div>
                                              <div className="space-y-4">
                                                  <div className="grid grid-cols-1 gap-2">
                                                      <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-gray-100">
                                                          <div className="flex flex-col"><span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Measurement Fee</span><span className="text-xs font-bold text-slate-700">Initial Visit</span></div>
                                                          <span className="font-black text-slate-900 text-sm">${config.installer.fees.measure.toFixed(2)}</span>
                                                      </div>
                                                      <div className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border border-gray-100">
                                                          <div className="flex flex-col"><span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Installation Fee</span><span className="text-xs font-bold text-slate-700">Per Shade Added</span></div>
                                                          <span className="font-black text-slate-900 text-sm">${config.installer.fees.installPerUnit.toFixed(2)}</span>
                                                      </div>
                                                  </div>
                                                  <div className="grid grid-cols-2 gap-3 pt-2">
                                                      <button onClick={() => { updateConfig('measureService', true); updateConfig('installService', false); }} className={`py-3 rounded-xl text-[10px] font-black uppercase tracking-widest border-2 transition-all flex flex-col items-center justify-center gap-1 ${config.measureService && !config.installService ? 'bg-indigo-600 text-white border-indigo-600 shadow-md' : 'bg-white text-slate-400 border-gray-100 hover:border-gray-200'}`}>
                                                          <span>Measure Only</span>
                                                          <span className={`text-[8px] opacity-70 ${config.measureService && !config.installService ? 'text-white' : 'text-slate-400'}`}>${config.installer.fees.measure} flat</span>
                                                      </button>
                                                      <button onClick={() => { updateConfig('measureService', true); updateConfig('installService', true); }} className={`py-3 rounded-xl text-[10px] font-black uppercase tracking-widest border-2 transition-all flex flex-col items-center justify-center gap-1 ${config.measureService && config.installService ? 'bg-indigo-600 text-white border-indigo-600 shadow-md' : 'bg-white text-slate-400 border-gray-100 hover:border-gray-200'}`}>
                                                          <span>Full Service</span>
                                                          <span className={`text-[8px] opacity-70 ${config.measureService && config.installService ? 'text-white' : 'text-slate-400'}`}>Recommended</span>
                                                      </button>
                                                  </div>
                                              </div>
                                          </div>
                                      ) : (
                                          <div className="text-center py-4 space-y-2">
                                              <div className="text-indigo-400 opacity-50 flex justify-center"><MapPin size={32} /></div>
                                              <p className="text-xs font-bold text-indigo-700">Enter your zip code to see available pros in your area.</p>
                                          </div>
                                      )}
                                  </div>
                              </div>
                          )}
                      </div>
                    )}

                    {index === 3 && <FabricSuggestions loading={loadingFabrics} fabrics={fabrics} onSelect={onSelectFabric} selectedId={config.material?.id} width={config.width} height={config.height} widthFraction={config.widthFraction} heightFraction={config.heightFraction} onAddSwatch={onAddSwatch} requestedSwatches={requestedSwatches} analysis={analysis} config={config} />}

                    {index === 4 && (
                      <div className="grid grid-cols-2 gap-3">
                          {['Inside Mount', 'Outside Mount'].map(m => (
                              <button key={m} onClick={() => updateConfig('mountType', m)} className={`p-4 border rounded-lg font-bold text-sm ${config.mountType === m ? 'border-slate-800 bg-slate-50' : 'border-gray-200 hover:bg-gray-50'}`}>{m}</button>
                          ))}
                      </div>
                    )}

                    {index === 5 && (
                      <div className="flex flex-col gap-6">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <button onClick={() => updateConfig('controlType', 'Metal Chain')} disabled={config.shape !== 'Standard'} className={`p-4 border rounded-lg font-bold text-sm flex justify-between items-center transition-all ${config.shape !== 'Standard' ? 'opacity-40 grayscale cursor-not-allowed' : (config.controlType === 'Metal Chain' ? 'border-slate-800 bg-slate-50' : 'border-gray-200 hover:bg-gray-50')}`}>
                                  <span>Manual Metal Chain</span>
                                  <span className="text-[10px] font-black text-slate-400">INCLUDED</span>
                              </button>
                              <button onClick={() => updateConfig('controlType', 'Motorized')} className={`p-4 border rounded-lg font-bold text-sm flex justify-between items-center transition-all ${config.controlType === 'Motorized' ? 'border-slate-800 bg-slate-50' : 'border-gray-200 hover:bg-gray-50'}`}>
                                  <span className="flex items-center gap-2">Smart Motorized <Zap size={14} className="text-indigo-600" /></span>
                                  <span className="text-[10px] font-black text-indigo-600">+$200.00</span>
                              </button>
                          </div>
                      </div>
                    )}

                    {index === 6 && (
                      <div className="space-y-6">
                          <div className="space-y-2">
                              <h4 className="text-xs font-bold text-slate-400 uppercase flex items-center gap-2"><Layout size={14} /> Valance Selection</h4>
                              {VALANCE_OPTIONS.map(opt => (
                                  <button key={opt.id} onClick={() => updateConfig('valanceType', opt.id as any)} className={`w-full p-4 border rounded-xl flex items-center justify-between text-left transition-all ${config.valanceType === opt.id ? 'border-slate-800 ring-1 ring-slate-800 bg-white' : 'border-gray-200 hover:bg-gray-50'}`}>
                                      <div><div className="text-sm font-bold">{opt.label}</div></div>
                                      <div className="text-xs font-black text-slate-400">{opt.pricePerFoot === 0 ? 'FREE' : `$${opt.pricePerFoot}/ft`}</div>
                                  </button>
                              ))}
                          </div>
                          <div className="pt-4 border-t border-gray-100 space-y-2">
                              <h4 className="text-xs font-bold text-slate-400 uppercase flex items-center gap-2"><Sidebar size={14} /> Side Channels</h4>
                              {SIDE_CHANNEL_OPTIONS.map(opt => (
                                  <button key={opt.id} onClick={() => updateConfig('sideChannelType', opt.id as any)} className={`w-full p-4 border rounded-xl flex items-center justify-between text-left transition-all ${config.sideChannelType === opt.id ? 'border-slate-800 ring-1 ring-slate-800 bg-white' : 'border-gray-200 hover:bg-gray-50'}`}>
                                      <div><div className="text-sm font-bold">{opt.label}</div></div>
                                      <div className="text-xs font-black text-slate-400">{opt.pricePerFoot === 0 ? 'FREE' : `$${opt.pricePerFoot}/ft`}</div>
                                  </button>
                              ))}
                          </div>
                      </div>
                    )}
                    
                    {index === 7 && (
                      <div className="flex flex-col gap-2">
                        <label className="text-xs font-bold text-gray-700">Number of Shades</label>
                        <select className="w-full border border-gray-300 rounded-md px-3 py-2.5 text-sm bg-white" onChange={(e) => updateConfig('quantity', Number(e.target.value))} value={config.quantity}>
                          {[1,2,3,4,5,6,7,8,9,10].map(n => <option key={n} value={n}>{n}</option>)}
                        </select>
                      </div>
                    )}
                  </div>

                  {/* STICKY NEXT STEP BUTTON - DEFINED ON EVERY STEP */}
                  <div className="sticky bottom-0 left-0 right-0 p-4 -mx-4 bg-white/95 backdrop-blur-md border-t border-gray-100 flex justify-end z-[50] shadow-[0_-12px_24px_rgba(0,0,0,0.05)]">
                      <button 
                          onClick={() => handleNextStep(index)} 
                          className="w-full sm:w-auto bg-slate-900 text-white font-black uppercase tracking-widest text-xs py-4 px-12 rounded-xl hover:bg-slate-800 transition-all flex items-center justify-center gap-2 shadow-xl hover:shadow-2xl active:scale-[0.98]"
                      >
                          {index === STEPS.length - 1 ? "Complete Configuration" : "Continue to Next Step"}
                          <ArrowRight size={16} />
                      </button>
                  </div>

                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default Stepper;