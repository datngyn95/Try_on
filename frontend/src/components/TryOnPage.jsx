import { useEffect, useRef, useState } from 'react';

import { useApp } from '../context/AppContext';

function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

function navigate(path) {
  if (window.location.pathname !== path) {
    window.history.pushState({}, '', path);
    window.dispatchEvent(new PopStateEvent('popstate'));
  }
}

export default function TryOnPage() {
  const { session, getProfile, getCategories, getProducts, tryOn } = useApp();

  const [profileMissing, setProfileMissing] = useState(false);
  const [categories, setCategories] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [products, setProducts] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [tryOnUrl, setTryOnUrl] = useState(null);
  const [loadingTryOn, setLoadingTryOn] = useState(false);
  const [tryOnError, setTryOnError] = useState('');
  const [pageError, setPageError] = useState('');

  const touchStartX = useRef(null);
  const pendingProductId = useRef(null);

  useEffect(() => {
    async function bootstrap() {
      try {
        const profileData = await getProfile(session.token);
        if (!profileData.profile?.fullBodyPhotoPath) {
          setProfileMissing(true);
          return;
        }

        const catData = await getCategories();
        const cats = catData.categories || [];
        setCategories(cats);
        if (cats.length > 0) {
          setSelectedCategoryId(cats[0].id);
        }
      } catch {
        setPageError('Không thể tải dữ liệu. Vui lòng thử lại.');
      }
    }

    bootstrap();
  }, []);

  useEffect(() => {
    if (!selectedCategoryId) return;

    setProducts([]);
    setCurrentIndex(0);
    setTryOnUrl(null);
    setTryOnError('');

    getProducts({ categoryId: selectedCategoryId })
      .then((d) => setProducts(d.products || []))
      .catch(() => setPageError('Không thể tải sản phẩm.'));
  }, [selectedCategoryId]);

  useEffect(() => {
    if (products.length === 0) return;

    const product = products[currentIndex];
    if (!product) return;

    pendingProductId.current = product.id;
    setTryOnUrl(null);
    setTryOnError('');
    setLoadingTryOn(true);

    tryOn(product.id, session.token)
      .then((data) => {
        if (pendingProductId.current !== product.id) return;
        setTryOnUrl(data.resultImageUrl);
      })
      .catch((err) => {
        if (pendingProductId.current !== product.id) return;
        const msg =
          err?.response?.data?.message || 'Không thể tạo ảnh thử đồ.';
        setTryOnError(msg);
      })
      .finally(() => {
        if (pendingProductId.current === product.id) {
          setLoadingTryOn(false);
        }
      });
  }, [products, currentIndex]);

  function handlePrev() {
    if (currentIndex > 0) setCurrentIndex((i) => i - 1);
  }

  function handleNext() {
    if (currentIndex < products.length - 1) setCurrentIndex((i) => i + 1);
  }

  function handleTouchStart(e) {
    touchStartX.current = e.touches[0].clientX;
  }

  function handleTouchEnd(e) {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (delta < -50) handleNext();
    else if (delta > 50) handlePrev();
  }

  const currentProduct = products[currentIndex] ?? null;

  if (profileMissing) {
    return (
      <div className="rounded-[2rem] border border-rose-400/30 bg-rose-400/10 p-6 text-rose-100 space-y-3">
        <div className="font-semibold text-lg">Bạn chưa có ảnh hồ sơ toàn thân</div>
        <p className="text-sm leading-6">
          Phòng thử đồ cần ảnh toàn thân của bạn để tạo kết quả. Hãy cập nhật
          hồ sơ trước.
        </p>
        <button
          type="button"
          onClick={() => navigate('/profile')}
          className="inline-flex items-center justify-center rounded-full bg-cyan-300 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-cyan-200 transition"
        >
          Đến trang hồ sơ
        </button>
      </div>
    );
  }

  if (pageError) {
    return (
      <div className="rounded-[2rem] border border-rose-400/30 bg-rose-400/10 p-6 text-rose-100">
        {pageError}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Category tabs */}
      <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5 shadow-glow backdrop-blur-2xl">
        <div className="text-sm text-slate-400 mb-3">Danh mục</div>
        {categories.length === 0 ? (
          <div className="text-sm text-slate-400">Đang tải danh mục…</div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategoryId(cat.id)}
                className={cn(
                  'rounded-full px-4 py-2 text-sm font-medium transition',
                  selectedCategoryId === cat.id
                    ? 'bg-cyan-300 text-slate-950'
                    : 'bg-white/10 text-slate-200 hover:bg-white/15',
                )}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Try-on viewer */}
      {products.length === 0 && selectedCategoryId ? (
        <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 text-center text-slate-400 text-sm">
          Danh mục chưa có sản phẩm
        </div>
      ) : products.length > 0 ? (
        <div className="grid gap-6 lg:grid-cols-[1fr_auto]">
          {/* Image area */}
          <div
            className="rounded-[2rem] border border-white/10 bg-white/5 p-5 shadow-glow backdrop-blur-2xl relative overflow-hidden select-none"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <div className="aspect-[3/4] w-full max-w-sm mx-auto flex items-center justify-center rounded-2xl bg-slate-950/60 overflow-hidden relative">
              {loadingTryOn && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-950/80">
                  <div className="h-8 w-8 rounded-full border-2 border-cyan-300 border-t-transparent animate-spin" />
                  <span className="text-sm text-slate-300">AI đang tạo ảnh thử đồ…</span>
                </div>
              )}
              {tryOnError && !loadingTryOn && (
                <div className="absolute inset-0 flex items-center justify-center p-6">
                  <p className="text-center text-sm text-rose-300">{tryOnError}</p>
                </div>
              )}
              {tryOnUrl && !loadingTryOn && (
                <img
                  src={tryOnUrl}
                  alt="Kết quả thử đồ"
                  className="w-full h-full object-cover"
                />
              )}
            </div>

            {/* Arrow navigation */}
            <div className="mt-4 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={handlePrev}
                disabled={currentIndex === 0}
                className="rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-white/15 disabled:opacity-30 disabled:cursor-not-allowed transition"
              >
                ← Trước
              </button>

              <span className="text-sm text-slate-400">
                {currentIndex + 1} / {products.length}
              </span>

              <button
                type="button"
                onClick={handleNext}
                disabled={currentIndex === products.length - 1}
                className="rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-white/15 disabled:opacity-30 disabled:cursor-not-allowed transition"
              >
                Sau →
              </button>
            </div>
          </div>

          {/* Product info */}
          {currentProduct && (
            <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5 shadow-glow backdrop-blur-2xl space-y-4 lg:w-72">
              <div>
                <div className="text-xs uppercase tracking-[0.24em] text-slate-400">Sản phẩm</div>
                <div className="mt-2 text-xl font-semibold text-white leading-snug">
                  {currentProduct.name}
                </div>
              </div>
              <div>
                <div className="text-xs uppercase tracking-[0.24em] text-slate-400">Giá</div>
                <div className="mt-1 text-2xl font-semibold text-cyan-200">
                  {Number(currentProduct.price).toLocaleString('vi-VN')}₫
                </div>
              </div>
              {currentProduct.flatLayPhotoUrl && (
                <div>
                  <div className="text-xs uppercase tracking-[0.24em] text-slate-400 mb-2">
                    Ảnh sản phẩm
                  </div>
                  <img
                    src={currentProduct.flatLayPhotoUrl}
                    alt={currentProduct.name}
                    className="w-full rounded-2xl object-cover aspect-square bg-slate-950/60"
                  />
                </div>
              )}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
