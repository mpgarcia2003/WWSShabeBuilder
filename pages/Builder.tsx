import React, { useState, useEffect, useMemo } from 'react';
import { ShoppingCart, Ruler, FileText, Layers, Layout, Zap, Sliders, Hash } from 'lucide-react';
import Visualizer from '../components/Visualizer';
import Stepper from '../components/Stepper';
import ConsultationModal from '../components/ConsultationModal';
import { ShadeConfig, Fabric, WindowSelection, CartItem, RoomAnalysis, ShapeType } from '../types';
import { DEFAULT_ROOM_IMAGE, getGridPrice, SHAPE_CONFIGS, getFabricUrl, VALANCE_OPTIONS } from '../constants';
import { getDynamicFabrics } from '../utils/storage';
import { useLanguage } from '../LanguageContext';

interface BuilderProps {
  addToCart: (item: CartItem) => void;
  addToSwatches: (fabric: Fabric) => void;
  swatches: Fabric[];
}

const parseFraction = (fraction: string): number => {
  if (!fraction || fraction === '0') return 0;
  if (fraction.includes('/')) {
    const [num, den] = fraction.split('/').map(Number);
    return num / den;
  }
  return Number(fraction) || 0;
};

const Builder: React.FC<BuilderProps> = ({ addToCart, addToSwatches, swatches }) => {
  const { t } = useLanguage();
  const [imageSrc, setImageSrc] = useState(DEFAULT_ROOM_IMAGE);
  const [selection, setSelection] = useState<WindowSelection | null>(null);
  const [analysis, setAnalysis] = useState<RoomAnalysis | undefined>(undefined);
  const [openStep, setOpenStep] = useState<number | null>(0);
  const [isConsultationOpen, setIsConsultationOpen] = useState(false);
  const [fabrics, setFabrics] = useState<Fabric[]>([]);
  const [isLoadingFabrics, setIsLoadingFabrics] = useState(false);

  const [config, setConfig] = useState<ShadeConfig>({
    step: 1, shape: 'Standard', shadeType: '', material: null, mountType: 'Inside Mount',
    width: 0, widthFraction: '0', height: 0, heightFraction: '0', customDims: {},
    controlType: 'Metal Chain', motorPower: 'Rechargeable', controlPosition: 'Right',
    rollType: 'Standard', bottomBar: 'Fabric Wrapped', quantity: 1, motorizedController: false,
    motorizedHub: false, zipCode: '', installer: null, measureService: true,
    installService: true, isMeasurementOnly: false, valanceType: 'none', sideChannelType: 'none'
  });

  useEffect(() => {
    setIsLoadingFabrics(true);
    setFabrics(getDynamicFabrics());
    setIsLoadingFabrics(false);
  }, []);

  useEffect(() => {
    if (config.shape === 'Standard') setImageSrc(DEFAULT_ROOM_IMAGE);
    else {
        const shapeConfig = SHAPE_CONFIGS[config.shape];
        if (shapeConfig && shapeConfig.mask) setImageSrc(shapeConfig.mask);
    }
  }, [config.shape]);

  const priceBreakdown = useMemo(() => {
    if (config.isMeasurementOnly && config.installer) return { product: 24.99, install: config.installer.fees.measure, total: 24.99 + config.installer.fees.measure };
    if (!config.width || !config.height || !config.material) return { product: 0, install: 0, total: 0 };
    
    const w = Number(config.width) + parseFraction(config.widthFraction);
    const h = Number(config.height) + parseFraction(config.heightFraction);
    
    const basePrice = getGridPrice(config.material.priceGroup, w, h, config.shape);
    let motorAddons = config.controlType === 'Motorized' ? (config.shape === 'Standard' ? 200 : 0) + (config.motorizedController ? 50 : 0) + (config.motorizedHub ? 50 : 0) : 0;
    const unitPrice = basePrice + motorAddons;
    const productTotal = unitPrice * config.quantity;
    const installCost = config.installer ? Math.max((config.measureService ? config.installer.fees.measure : 0) + (config.installService ? config.installer.fees.installPerUnit * config.quantity : 0), config.installer.fees.minimum) : 0;
    
    return { product: productTotal, install: installCost, total: productTotal + installCost };
  }, [config]);

  const currentShape = SHAPE_CONFIGS[config.shape as ShapeType] || SHAPE_CONFIGS.Standard;

  return (
    <div className="bg-gray-100 min-h-screen">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row min-h-[calc(100vh-64px)] bg-white shadow-2xl relative">
        {/* LEFT PANEL: Smaller Visualizer - 60% Width */}
        <div className="w-full md:w-3/5 md:sticky md:top-16 md:h-[calc(100vh-64px)] bg-gray-50 border-r border-gray-200 flex flex-col p-4 overflow-hidden">
          <div className="flex-1 min-h-0 bg-white rounded-xl shadow-sm overflow-hidden relative">
            <Visualizer 
                imageSrc={imageSrc} 
                onImageChange={setImageSrc} 
                onSelectionChange={setSelection} 
                selection={selection} 
                onConfirmSelection={(res) => { if (res) setAnalysis(res); setOpenStep(3); }} 
                selectedFabric={config.material} 
                shape={config.shape} 
            />
          </div>

          <div className="mt-4 bg-white rounded-xl border border-gray-200 p-4 shadow-sm shrink-0">
            <div className="flex items-center justify-between mb-3 pb-3 border-b border-gray-50">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                <FileText size={12} className="text-indigo-600" /> Configuration Blueprint
              </h3>
            </div>
            
            <div className="grid grid-cols-4 sm:grid-cols-4 gap-4">
              <div className="space-y-1">
                <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Shape</div>
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-800">
                  <img src={currentShape.mask} className="w-3.5 h-3.5 object-contain opacity-60" />
                  <span className="truncate">{config.shape}</span>
                </div>
              </div>

              <div className="space-y-1">
                <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Material</div>
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-800 truncate">
                  {config.material ? config.material.name : <span className="text-slate-300">Pending</span>}
                </div>
              </div>

              <div className="space-y-1">
                <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Size</div>
                <div className="text-[11px] font-bold text-slate-800 flex items-center gap-1.5">
                  <Ruler size={12} className="text-slate-300" />
                  {config.width ? `${config.width}" x ${config.height}"` : '--'}
                </div>
              </div>

              <div className="space-y-1">
                <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Qty</div>
                <div className="text-[11px] font-bold text-slate-800 flex items-center gap-1.5">
                  <Hash size={12} className="text-slate-300" />
                  {config.quantity}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: Configuration Steps - 40% Width */}
        <div className="w-full md:w-2/5 flex flex-col bg-white border-l border-gray-200">
          <div className="flex-1 overflow-y-auto p-6">
              <Stepper 
                  openStep={openStep} 
                  setOpenStep={setOpenStep} 
                  config={config} 
                  setConfig={setConfig} 
                  activeFabricName={config.material?.name} 
                  onBrowseFabrics={() => setOpenStep(3)} 
                  fabrics={fabrics} 
                  loadingFabrics={isLoadingFabrics} 
                  onSelectFabric={(f) => setConfig({ ...config, material: f })} 
                  onAddSwatch={addToSwatches} 
                  requestedSwatches={swatches.map(s => s.id)} 
                  analysis={analysis} 
              />
          </div>
          
          <div className="p-6 bg-white border-t border-gray-100 shadow-[0_-10px_40px_rgba(0,0,0,0.02)] sticky bottom-0 z-30">
              <div className="flex justify-between items-end mb-4">
                  <div>
                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">{t('builder.total')}</div>
                    <div className="text-3xl font-bold text-slate-900">${priceBreakdown.total.toFixed(2)}</div>
                  </div>
                  <div className="text-[10px] font-bold text-green-600 uppercase tracking-wide bg-green-50 px-2 py-1 rounded">
                    {t('builder.shipping')}
                  </div>
              </div>
              <button 
                  onClick={() => addToCart({ id: `item_${Date.now()}`, config: { ...config }, unitPrice: priceBreakdown.product / (config.quantity || 1), installerFee: priceBreakdown.install, totalPrice: priceBreakdown.total, timestamp: Date.now() })} 
                  disabled={(!config.material && !config.isMeasurementOnly) || (priceBreakdown.total === 0)} 
                  className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold text-lg hover:bg-slate-800 disabled:opacity-30 transition-all flex items-center justify-center gap-3 shadow-lg"
              >
                <ShoppingCart size={22} /> {config.isMeasurementOnly ? t('builder.measure') : t('builder.add')}
              </button>
              <button 
                  onClick={() => setIsConsultationOpen(true)} 
                  className="w-full mt-3 text-[11px] font-bold text-slate-400 hover:text-indigo-600 transition-colors uppercase tracking-widest"
              >
                  {t('builder.help')}
              </button>
          </div>
        </div>
        <ConsultationModal isOpen={isConsultationOpen} onClose={() => setIsConsultationOpen(false)} />
      </div>
    </div>
  );
};

export default Builder;