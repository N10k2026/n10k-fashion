'use client';

import { useCartStore, Product } from '@/lib/store';
import { X, GitCompare, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/hooks/use-toast';

export default function ProductCompare() {
  const compareList = useCartStore((state) => state.compareList);
  const isCompareOpen = useCartStore((state) => state.isCompareOpen);
  const setCompareOpen = useCartStore((state) => state.setCompareOpen);
  const removeFromCompare = useCartStore((state) => state.removeFromCompare);
  const clearCompare = useCartStore((state) => state.clearCompare);
  const addToCompare = useCartStore((state) => state.addToCompare);

  const handleAddToCompare = (product: Product) => {
    if (compareList.length >= 2) {
      toast({ title: 'Máximo 2 productos para comparar', variant: 'destructive' });
      return;
    }
    if (compareList.some((p) => p.id === product.id)) {
      toast({ title: 'Este producto ya está en la comparación' });
      return;
    }
    addToCompare(product);
    toast({ title: 'Producto agregado a comparación' });
  };

  return (
    <>
      {/* Sticky comparison bar at bottom — visible when at least 1 product selected */}
      {compareList.length > 0 && !isCompareOpen && (
        <div className="fixed bottom-0 left-0 right-0 z-50 animate-slide-up">
          <div className="bg-card/95 backdrop-blur-2xl border-t border-[#E30613]/30 shadow-2xl shadow-black/50">
            <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-3">
              {/* Product thumbnails */}
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <GitCompare className="h-5 w-5 text-[#E30613] shrink-0" />
                <span className="text-xs font-montserrat-bold text-muted-foreground tracking-wider uppercase shrink-0">
                  Comparar:
                </span>
                {compareList.map((product) => (
                  <div key={product.id} className="relative group shrink-0">
                    <div className="w-12 h-12 rounded-lg overflow-hidden border border-border/50">
                      <img
                        src={product.images[0] || product.image}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <button
                      onClick={() => removeFromCompare(product.id)}
                      className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#E30613] text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                      aria-label={`Quitar ${product.name} de comparación`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                {/* Empty slot */}
                {compareList.length < 2 && (
                  <div className="w-12 h-12 rounded-lg border-2 border-dashed border-muted-foreground/30 flex items-center justify-center shrink-0">
                    <span className="text-muted-foreground/30 text-lg">+</span>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  onClick={() => {
                    if (compareList.length === 2) {
                      setCompareOpen(true);
                    } else {
                      toast({ title: 'Selecciona 2 productos para comparar' });
                    }
                  }}
                  className="bg-[#E30613] hover:bg-[#c90511] text-white text-xs font-montserrat-bold tracking-wider uppercase px-5 py-2.5 rounded-lg btn-press"
                  disabled={compareList.length < 2}
                >
                  <GitCompare className="h-4 w-4 mr-1.5" />
                  Comparar Ahora
                </Button>
                <Button
                  onClick={clearCompare}
                  variant="ghost"
                  size="icon"
                  className="text-muted-foreground hover:text-[#E30613] shrink-0"
                  aria-label="Limpiar comparación"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Comparison Modal */}
      <Dialog open={isCompareOpen} onOpenChange={setCompareOpen}>
        <DialogContent className="bg-card border-border max-w-3xl w-[95vw] max-h-[85vh] overflow-y-auto p-0">
          <DialogTitle className="sr-only">Comparar Productos</DialogTitle>
          <DialogDescription className="sr-only">Comparación lado a lado de dos productos</DialogDescription>

          {/* Header */}
          <div className="sticky top-0 bg-card/98 backdrop-blur-xl border-b border-border z-10 px-6 py-4 flex items-center justify-between">
            <h2 className="text-foreground font-montserrat-extrabold text-lg flex items-center gap-2">
              <GitCompare className="h-5 w-5 text-[#E30613]" />
              Comparar Productos
            </h2>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setCompareOpen(false)}
              className="text-muted-foreground hover:text-foreground"
              aria-label="Cerrar comparación"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Comparison Table */}
          {compareList.length === 2 ? (
            <div className="p-6">
              <div className="grid grid-cols-2 gap-6">
                {compareList.map((product) => (
                  <div key={product.id} className="space-y-4">
                    {/* Image */}
                    <div className="aspect-square rounded-xl overflow-hidden bg-background border border-border/50">
                      <img
                        src={product.images[0] || product.image}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Name */}
                    <h3 className="text-foreground font-montserrat-extrabold text-base leading-tight">
                      {product.name}
                    </h3>

                    {/* Category */}
                    <Badge className="bg-[#E30613]/15 text-[#E30613] text-[10px] font-montserrat-bold px-2 py-0.5 rounded-md border-0">
                      {product.category}
                    </Badge>

                    {/* Price */}
                    <div>
                      <p className="text-[#E30613] text-xl font-montserrat-extrabold">${product.price.toFixed(2)}</p>
                      {product.originalPrice && (
                        <p className="text-muted-foreground text-sm line-through">${product.originalPrice.toFixed(2)}</p>
                      )}
                    </div>

                    {/* Colors */}
                    <div>
                      <p className="text-muted-foreground text-[10px] font-montserrat-bold tracking-[0.12em] uppercase mb-2">Colores</p>
                      <div className="flex flex-wrap gap-1.5">
                        {product.colors.map((color) => (
                          <div
                            key={color.name}
                            className="w-6 h-6 rounded-full border border-border/50"
                            style={{ backgroundColor: color.hex }}
                            title={color.name}
                          />
                        ))}
                      </div>
                      <p className="text-muted-foreground/60 text-[10px] font-montserrat-medium mt-1">
                        {product.colors.map((c) => c.name).join(', ')}
                      </p>
                    </div>

                    {/* Sizes */}
                    <div>
                      <p className="text-muted-foreground text-[10px] font-montserrat-bold tracking-[0.12em] uppercase mb-2">Tallas</p>
                      <div className="flex flex-wrap gap-1.5">
                        {product.sizes.map((size) => (
                          <span
                            key={size}
                            className="min-w-[32px] h-8 px-2 flex items-center justify-center text-xs font-montserrat-bold text-foreground bg-background border border-border/50 rounded-lg"
                          >
                            {size}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Description */}
                    <div>
                      <p className="text-muted-foreground text-[10px] font-montserrat-bold tracking-[0.12em] uppercase mb-2">Descripción</p>
                      <p className="text-muted-foreground text-xs font-montserrat-medium leading-relaxed">
                        {product.description}
                      </p>
                    </div>

                    {/* Badges */}
                    <div className="flex gap-1.5">
                      {product.isNew && (
                        <Badge className="bg-[#E30613] text-white font-bold rounded-lg text-[9px] px-2 py-0.5">NUEVO</Badge>
                      )}
                      {product.isBestSeller && (
                        <Badge className="bg-foreground/90 text-background font-bold rounded-lg text-[9px] px-2 py-0.5">TOP VENTAS</Badge>
                      )}
                    </div>

                    {/* Remove button */}
                    <Button
                      variant="ghost"
                      onClick={() => removeFromCompare(product.id)}
                      className="text-muted-foreground hover:text-[#E30613] text-xs font-montserrat-bold tracking-wider uppercase w-full border border-border/50"
                    >
                      <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                      Quitar
                    </Button>
                  </div>
                ))}
              </div>

              {/* Clear All */}
              <div className="mt-6 pt-4 border-t border-border text-center">
                <Button
                  variant="ghost"
                  onClick={clearCompare}
                  className="text-muted-foreground hover:text-[#E30613] text-xs font-montserrat-bold tracking-wider uppercase"
                >
                  <Trash2 className="h-3.5 w-3.5 mr-1.5" />
                  Limpiar Comparación
                </Button>
              </div>
            </div>
          ) : (
            <div className="py-12 text-center">
              <GitCompare className="h-10 w-10 text-muted-foreground/20 mx-auto mb-3" />
              <p className="text-muted-foreground text-sm font-montserrat-medium">
                Selecciona 2 productos para comparar
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
