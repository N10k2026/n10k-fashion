'use client';

import { useState, useEffect, useCallback } from 'react';
import { Star, MessageSquare, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';

interface Review {
  id: string;
  productId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

interface ProductReviewsProps {
  productId: string;
}

function StarRating({ rating, size = 'sm' }: { rating: number; size?: 'sm' | 'md' | 'lg' }) {
  const sizeClass = size === 'lg' ? 'h-5 w-5' : size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5';
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${sizeClass} ${
            star <= rating
              ? 'text-[#E30613] fill-[#E30613]'
              : 'text-muted-foreground/30'
          } transition-colors`}
        />
      ))}
    </div>
  );
}

function InteractiveStarSelector({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          onMouseEnter={() => setHovered(star)}
          onMouseLeave={() => setHovered(0)}
          className="transition-transform duration-150 hover:scale-110 cursor-pointer"
          aria-label={`${star} estrella${star > 1 ? 's' : ''}`}
        >
          <Star
            className={`h-6 w-6 ${
              star <= (hovered || value)
                ? 'text-[#E30613] fill-[#E30613]'
                : 'text-muted-foreground/30'
            } transition-colors`}
          />
        </button>
      ))}
      {value > 0 && (
        <span className="ml-2 text-sm text-muted-foreground font-montserrat-medium">
          {value} de 5
        </span>
      )}
    </div>
  );
}

export default function ProductReviews({ productId }: ProductReviewsProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [formName, setFormName] = useState('');
  const [formRating, setFormRating] = useState(0);
  const [formComment, setFormComment] = useState('');

  const fetchReviews = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/reviews?productId=${productId}`);
      if (res.ok) {
        const data = await res.json();
        setReviews(data);
      }
    } catch (error) {
      console.error('Error fetching reviews:', error);
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  // Calculate stats
  const totalReviews = reviews.length;
  const averageRating = totalReviews > 0
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews
    : 0;

  // Rating distribution
  const distribution = [5, 4, 3, 2, 1].map((star) => {
    const count = reviews.filter((r) => r.rating === star).length;
    const percentage = totalReviews > 0 ? (count / totalReviews) * 100 : 0;
    return { star, count, percentage };
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formRating === 0) {
      toast({ title: 'Selecciona una calificación', variant: 'destructive' });
      return;
    }
    if (!formName.trim()) {
      toast({ title: 'Ingresa tu nombre', variant: 'destructive' });
      return;
    }
    if (!formComment.trim()) {
      toast({ title: 'Escribe un comentario', variant: 'destructive' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          userName: formName.trim(),
          rating: formRating,
          comment: formComment.trim(),
        }),
      });

      if (res.ok) {
        toast({ title: '¡Reseña publicada con éxito!' });
        setFormName('');
        setFormRating(0);
        setFormComment('');
        setShowForm(false);
        fetchReviews();
      } else {
        const data = await res.json();
        toast({ title: data.error || 'Error al publicar la reseña', variant: 'destructive' });
      }
    } catch {
      toast({ title: 'Error de conexión', variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('es-VE', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const visibleReviews = showAll ? reviews : reviews.slice(0, 3);

  return (
    <div className="mt-6 border-t border-border pt-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-foreground font-montserrat-extrabold text-lg flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-[#E30613]" />
          Reseñas
        </h3>
        <Button
          onClick={() => setShowForm(!showForm)}
          className="bg-[#E30613] hover:bg-[#c90511] text-white text-xs font-montserrat-bold tracking-wider uppercase px-4 py-2 rounded-lg"
          size="sm"
        >
          Escribir Reseña
        </Button>
      </div>

      {/* Review Form */}
      {showForm && (
        <div className="mb-6 p-4 bg-card border border-border rounded-xl animate-slide-up">
          <h4 className="text-foreground font-montserrat-bold text-sm mb-4">Tu opinión importa</h4>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-muted-foreground text-xs font-montserrat-bold tracking-wider uppercase mb-1.5 block">
                Nombre
              </label>
              <input
                type="text"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="Tu nombre"
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground text-sm font-montserrat-medium placeholder:text-muted-foreground/50 focus:border-[#E30613] focus:outline-none transition-colors"
                maxLength={50}
              />
            </div>
            <div>
              <label className="text-muted-foreground text-xs font-montserrat-bold tracking-wider uppercase mb-1.5 block">
                Calificación
              </label>
              <InteractiveStarSelector value={formRating} onChange={setFormRating} />
            </div>
            <div>
              <label className="text-muted-foreground text-xs font-montserrat-bold tracking-wider uppercase mb-1.5 block">
                Comentario
              </label>
              <textarea
                value={formComment}
                onChange={(e) => setFormComment(e.target.value)}
                placeholder="Cuéntanos tu experiencia con este producto..."
                rows={3}
                className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground text-sm font-montserrat-medium placeholder:text-muted-foreground/50 focus:border-[#E30613] focus:outline-none transition-colors resize-none"
                maxLength={500}
              />
            </div>
            <div className="flex items-center gap-3">
              <Button
                type="submit"
                disabled={submitting}
                className="bg-[#E30613] hover:bg-[#c90511] text-white text-xs font-montserrat-bold tracking-wider uppercase px-6 py-2 rounded-lg btn-press"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                    Publicando...
                  </>
                ) : (
                  'Publicar Reseña'
                )}
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setShowForm(false)}
                className="text-muted-foreground text-xs font-montserrat-bold tracking-wider uppercase hover:text-foreground"
              >
                Cancelar
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Stats Section */}
      {totalReviews > 0 && (
        <div className="flex flex-col sm:flex-row gap-6 mb-6">
          {/* Average Rating */}
          <div className="flex flex-col items-center justify-center min-w-[120px]">
            <span className="text-foreground text-4xl font-montserrat-black">
              {averageRating.toFixed(1)}
            </span>
            <StarRating rating={Math.round(averageRating)} size="md" />
            <span className="text-muted-foreground text-xs font-montserrat-medium mt-1">
              {totalReviews} reseña{totalReviews !== 1 ? 's' : ''}
            </span>
          </div>

          {/* Distribution Bars */}
          <div className="flex-1 space-y-1.5">
            {distribution.map(({ star, count, percentage }) => (
              <div key={star} className="flex items-center gap-2">
                <span className="text-muted-foreground text-xs font-montserrat-bold w-3 text-right">{star}</span>
                <Star className="h-3 w-3 text-[#E30613] fill-[#E30613]" />
                <div className="flex-1 h-2.5 bg-muted/30 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#E30613] rounded-full transition-all duration-500"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <span className="text-muted-foreground text-[10px] font-montserrat-medium w-8 text-right">
                  {count > 0 ? `${Math.round(percentage)}%` : '0%'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reviews List */}
      {loading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-5 w-5 text-[#E30613] animate-spin" />
          <span className="ml-2 text-muted-foreground text-sm font-montserrat-medium">Cargando reseñas...</span>
        </div>
      ) : totalReviews === 0 ? (
        <div className="text-center py-8">
          <MessageSquare className="h-10 w-10 text-muted-foreground/30 mx-auto mb-2" />
          <p className="text-muted-foreground text-sm font-montserrat-medium">Aún no hay reseñas</p>
          <p className="text-muted-foreground/60 text-xs font-montserrat-medium mt-1">Sé el primero en compartir tu opinión</p>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleReviews.map((review) => (
            <div
              key={review.id}
              className="p-4 bg-card/50 border border-border/50 rounded-xl"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#E30613] to-[#ff4d4f] flex items-center justify-center shrink-0">
                    <span className="text-[10px] font-montserrat-black text-white">
                      {review.userName.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="text-foreground text-sm font-montserrat-bold">{review.userName}</p>
                    <p className="text-muted-foreground text-[10px] font-montserrat-medium">{formatDate(review.createdAt)}</p>
                  </div>
                </div>
                <StarRating rating={review.rating} size="sm" />
              </div>
              <p className="text-muted-foreground text-sm font-montserrat-medium leading-relaxed pl-[42px]">
                {review.comment}
              </p>
            </div>
          ))}

          {/* Show more/less */}
          {totalReviews > 3 && (
            <button
              onClick={() => setShowAll(!showAll)}
              className="w-full flex items-center justify-center gap-1.5 text-[#E30613] text-xs font-montserrat-bold tracking-wider uppercase py-2 hover:underline cursor-pointer transition-colors"
            >
              {showAll ? (
                <>
                  Ver menos <ChevronUp className="h-3.5 w-3.5" />
                </>
              ) : (
                <>
                  Ver más ({totalReviews - 3} reseña{totalReviews - 3 !== 1 ? 's' : ''}) <ChevronDown className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
