import { useEffect, useState } from 'react';
import { Star, ExternalLink, MessageSquareQuote, ShieldCheck } from 'lucide-react';
import { API_URL } from '../../utils/api';

const getInitials = (name) => {
  if (!name || typeof name !== 'string') return 'MR';
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
};

export default function GoogleReviewsSection({
  title = 'Verified Google & Customer Reviews',
  subtitle = 'Real feedback from homeowners, apartment associations, and industrial pump operators.',
  compact = false
}) {
  const [googleData, setGoogleData] = useState({
    configured: false,
    rating: null,
    totalRatings: 0,
    googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=MOSH+Automation+Coimbatore',
    reviews: []
  });
  const [fallbackReviews, setFallbackReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const [gRes, rRes] = await Promise.all([
          fetch(`${API_URL}/api/reviews/google`).then((r) => (r.ok ? r.json() : null)).catch(() => null),
          fetch(`${API_URL}/api/reviews`).then((r) => (r.ok ? r.json() : null)).catch(() => null)
        ]);

        if (!mounted) return;

        if (gRes?.success) {
          setGoogleData({
            configured: Boolean(gRes.configured),
            rating: gRes.rating,
            totalRatings: gRes.totalRatings || 0,
            googleMapsUrl: gRes.googleMapsUrl || 'https://www.google.com/maps/search/?api=1&query=MOSH+Automation+Coimbatore',
            reviews: Array.isArray(gRes.reviews) ? gRes.reviews : []
          });
        }

        if (rRes?.success && Array.isArray(rRes.reviews)) {
          const featured = rRes.reviews.filter((rev) => rev.featured);
          setFallbackReviews((featured.length ? featured : rRes.reviews).slice(0, 6));
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, []);

  const hasLiveGoogle = googleData.configured && googleData.reviews.length > 0;
  const displayedReviews = hasLiveGoogle
    ? googleData.reviews
    : fallbackReviews.map((r) => ({
        id: r.id,
        authorName: r.customerName || 'Verified Customer',
        profilePhotoUrl: '',
        rating: Number(r.rating) || 5,
        relativeTimeDescription: r.productName || 'MOSH Automation',
        text: r.comment || ''
      }));

  return (
    <section className={compact ? 'space-y-3' : 'py-12 px-4 sm:px-6 bg-slate-50 border-t border-slate-200/80'}>
      <div className={compact ? 'space-y-3' : 'max-w-7xl mx-auto space-y-5'}>
        <div className="bg-white border border-slate-200 rounded-2xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full">
              <ShieldCheck size={13} />
              <span>{hasLiveGoogle ? 'Google Reviews Live' : 'Google & Customer Reviews'}</span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900">{title}</h2>
            <p className="text-xs text-slate-500">{subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {googleData.rating && (
              <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 px-3 py-2 rounded-xl">
                <span className="text-sm font-bold text-slate-900">{googleData.rating.toFixed(1)}</span>
                <div className="flex items-center gap-0.5 text-amber-500">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      size={13}
                      className={s <= Math.round(googleData.rating) ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}
                    />
                  ))}
                </div>
                <span className="text-[11px] font-semibold text-slate-600">
                  ({googleData.totalRatings} Google reviews)
                </span>
              </div>
            )}

            <a
              href={googleData.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3.5 py-2.5 rounded-xl transition-colors"
            >
              <Star size={13} className="fill-white" />
              <span>View on Google</span>
              <ExternalLink size={12} />
            </a>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 bg-white border border-slate-200 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : displayedReviews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
            {displayedReviews.map((rev) => (
              <article
                key={rev.id}
                className="bg-white border border-slate-200 rounded-2xl p-2.5 flex flex-col justify-between gap-2.5"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      {rev.profilePhotoUrl ? (
                        <img
                          src={rev.profilePhotoUrl}
                          alt={rev.authorName}
                          className="h-8 w-8 rounded-full object-cover border border-slate-200 shrink-0"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="h-8 w-8 rounded-full bg-blue-50 text-blue-700 border border-blue-100 flex items-center justify-center text-xs font-bold shrink-0">
                          {getInitials(rev.authorName)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <h3 className="text-xs font-bold text-slate-900 truncate">{rev.authorName}</h3>
                        <p className="text-[11px] text-slate-400 truncate">{rev.relativeTimeDescription}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-0.5 shrink-0">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          size={12}
                          className={s <= rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}
                        />
                      ))}
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-4">
                    {rev.text || 'Rated 5 stars for MOSH Automation quality and support.'}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] font-semibold text-slate-400">
                  <span>{hasLiveGoogle ? 'Posted on Google' : 'Verified Buyer'}</span>
                  <MessageSquareQuote size={12} className="text-blue-600" />
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-2xl p-4 text-center space-y-2">
            <p className="text-xs font-semibold text-slate-600">
              See our latest customer ratings and feedback directly on Google Maps.
            </p>
            <a
              href={googleData.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:underline"
            >
              <span>Open Google Reviews</span>
              <ExternalLink size={12} />
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
