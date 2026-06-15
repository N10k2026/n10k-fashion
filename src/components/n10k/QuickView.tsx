'use client';

import { Product, useCartStore } from '@/lib/store';
import { ShoppingBag, Eye, X } from 'lucide-react';
import { useState, useCallback, useMemo } from 'react';
import { Button } from '@/components/ui/button';

interface QuickViewProps {
  product: Product;
  colorName?: string;
  isOpen: boolean;
  onClose: () => void;
}

export default function QuickView({ product, colorName, isOpen, onClose }: QuickViewProps) {
  const addItem = useCartStore((state) => state.addItem);
  const setSelectedProduct = useCartStore((state) => state.setSelectedProduct);
  const setPreselectedColor = useCartStore((state) => state.setPreselectedColor);
  const setDetailOpen = useCartStore((state) => state.setDetailOpen);

  const [activeColor, setActiveColor] = useState(colorName || product.colors[0]?.name || '');

  // Get images for the active color
  const currentImage = useMemo(() => {
    if (product.colorImages && product.colorImages[activeColor] && product.colorImages[activeColor].length > 0) {
      return product.colorImages[activeColor][0];
    }
    return product.images.length > 0 ? product.images[0] : product.image;
  }, [product, activeColor]);

  const handleAddToCart = useCallback(() => {
    addItem({
      product,
      quantity: 1,
      selectedSize: product.sizes[0],
      selectedColor: activeColor,
    });
    onClose();
  }, [product, activeColor, addItem, onClose]);

  const handleViewDetail = useCallback(() => {
    setSelectedProduct(product);
    setPreselectedColor(activeColor);
    setDetailOpen(true);
    onClose();
  }, [product, activeColor, setSelectedProduct, setPreselectedColor, setDetailOpen, onClose]);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Quick View Card */}
      <div className="fixed inset-0 z-[61] flex items-center justify-center p-4 pointer-events-none">
        <div
          className="relative bg-[#111111] border border-white/10 rounded-2xl overflow-hidden max-w-md w-full shadow-2xl shadow-black/50 pointer-events-auto animate-in fade-in zoom-in-95 duration-200"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-black/50 backdrop-blur-sm border border-white/10 flex items-center justify-center text-white/60 hover:text-white hover:border-white/30 transition-all duration-200 cursor-pointer"
            aria-label="Cerrar vista rápida"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="flex flex-col sm:flex-row">
            {/* Image */}
            <div className="relative sm:w-[200px] aspect-square sm:aspect-auto flex-shrink-0 overflow-hidden">
              <img
                src={currentImage}
                alt={product.name}
                className="w-full h-full object-cover"
              />
              {/* Badges */}
              <div className="absolute top-2 left-2 flex flex-col gap-1">
                {product.isNew && (
                  <span className="bg-[#E30613] text-white text-[8px] font-montserrat-bold tracking-wider uppercase px-1.5 py-0.5 rounded">
                    NUEVO
                  </span>
                )}
                {product.isBestSeller && (
                  <span className="bg-white/90 text-black text-[8px] font-montserrat-bold tracking-wider uppercase px-1.5 py-0.5 rounded">
                    TOP
                  </span>
                )}
              </div>
            </div>

            {/* Info */}
            <div className="flex flex-col p-4 flex-1 min-w-0">
              {/* Category */}
              <p className="text-[#E30613] text-[9px] font-montserrat-bold tracking-[0.15em] uppercase mb-0.5">
                {product.category}
              </p>

              {/* Name */}
              <h3 className="text-white text-sm font-montserrat-extrabold tracking-[0.02em] leading-tight mb-1.5 line-clamp-2">
                {product.name}
              </h3>

              {/* Price */}
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg font-montserrat-extrabold text-white">
                  ${product.price.toFixed(2)}
                </span>
                {product.originalPrice && (
                  <span className="text-xs text-gray-500 line-through">
                    ${product.originalPrice.toFixed(2)}
                  </span>
                )}
              </div>

              {/* Brief Description */}
              <p className="text-gray-400 text-[11px] leading-relaxed mb-3 line-clamp-2 font-montserrat-medium">
                {product.description}
              </p>

              {/* Color options */}
              {product.colors.length > 1 && (
                <div className="mb-3">
                  <p className="text-[10px] font-montserrat-bold text-white/60 tracking-[0.1em] uppercase mb-1.5">
                    Color: <span className="text-[#E30613]">{activeColor}</span>
                  </p>
                  <div className="flex gap-2">
                    {product.colors.map((color) => (
                      <button
                        key={color.name}
                        className={`w-6 h-6 rounded-full border-2 transition-all duration-200 cursor-pointer ${
                          activeColor === color.name
                            ? 'border-[#E30613] scale-110 shadow-md shadow-[#E30613]/25'
                            : 'border-white/20 hover:border-white/50 hover:scale-105'
                        }`}
                        style={{ backgroundColor: color.hex }}
                        onClick={() => setActiveColor(color.name)}
                        title={color.name}
                        aria-label={`Color ${color.name}`}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Action buttons */}
              <div className="flex gap-2 mt-auto">
                <Button
                  className="flex-1 bg-[#E30613] hover:bg-[#ff2d34] text-white font-montserrat-bold text-[11px] py-2.5 rounded-xl tracking-[0.04em] shadow-lg shadow-[#E30613]/20 transition-all duration-300 hover:scale-[1.02] cursor-pointer"
                  onClick={handleAddToCart}
                >
                  <ShoppingBag className="h-3.5 w-3.5 mr-1.5 flex-shrink-0" />
                  Agregar al Carrito
                </Button>
                <Button
                  variant="outline"
                  className="border-white/20 text-white hover:bg-white/5 hover:text-white hover:border-white/30 font-montserrat-bold text-[11px] py-2.5 px-3 rounded-xl tracking-[0.04em] transition-all duration-300 cursor-pointer"
                  onClick={handleViewDetail}
                >
                  <Eye className="h-3.5 w-3.5 mr-1.5 flex-shrink-0" />
                  Ver Detalle
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
