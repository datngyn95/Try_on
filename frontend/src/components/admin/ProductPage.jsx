import { useEffect, useMemo, useState } from 'react';

import { useApp } from '../../context/AppContext';

import ProductForm from './ProductForm';

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api';
const uploadBaseUrl = apiBaseUrl.replace(/\/api\/?$/, '');

function resolvePhotoUrl(product) {
  const path = product.flatLayPhotoPath;

  if (!path) {
    return '';
  }

  if (product.flatLayPhotoUrl) {
    return product.flatLayPhotoUrl;
  }

  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }

  return `${uploadBaseUrl}/uploads/${path}`;
}

function formatPrice(value) {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(value || 0);
}

function ProductPage() {
  const {
    session,
    getCategories,
    getProducts,
    createProduct,
    updateProduct,
    deleteProduct,
  } = useApp();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [editingProduct, setEditingProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [requestError, setRequestError] = useState('');
  const [notice, setNotice] = useState('');

  const selectedCategoryName = useMemo(() => {
    if (!selectedCategoryId) {
      return 'Tất cả danh mục';
    }

    return (
      categories.find((category) => category.id === selectedCategoryId)?.name ||
      'Danh mục đã chọn'
    );
  }, [categories, selectedCategoryId]);

  const loadCategories = async () => {
    const data = await getCategories();
    setCategories(data.categories || []);
  };

  const loadProducts = async (categoryId = selectedCategoryId) => {
    setLoading(true);
    setRequestError('');

    try {
      const data = await getProducts({ categoryId });
      setProducts(data.products || []);
    } catch (error) {
      setRequestError(
        error?.response?.data?.message || 'Không thể tải danh sách sản phẩm.',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const loadInitialData = async () => {
      setLoading(true);
      setRequestError('');

      try {
        await loadCategories();
        await loadProducts('');
      } catch (error) {
        setRequestError(
          error?.response?.data?.message || 'Không thể tải dữ liệu quản trị.',
        );
        setLoading(false);
      }
    };

    loadInitialData();
  }, []);

  const handleFilterChange = async (event) => {
    const categoryId = event.target.value;
    setSelectedCategoryId(categoryId);
    setEditingProduct(null);
    await loadProducts(categoryId);
  };

  const handleSubmitProduct = async (formData) => {
    setRequestError('');
    setNotice('');

    try {
      const result = editingProduct
        ? await updateProduct(editingProduct.id, formData, session.token)
        : await createProduct(formData, session.token);

      setNotice(result.message || 'Đã lưu sản phẩm.');
      setEditingProduct(null);
      await loadCategories();
      await loadProducts(selectedCategoryId);
    } catch (error) {
      setRequestError(
        error?.response?.data?.message || 'Không thể lưu sản phẩm.',
      );
      throw error;
    }
  };

  const handleDelete = async (product) => {
    const confirmed = window.confirm(`Xóa sản phẩm "${product.name}"?`);

    if (!confirmed) {
      return;
    }

    setRequestError('');
    setNotice('');

    try {
      const result = await deleteProduct(product.id, session.token);
      setNotice(result.message || 'Đã xóa sản phẩm.');
      if (editingProduct?.id === product.id) {
        setEditingProduct(null);
      }
      await loadCategories();
      await loadProducts(selectedCategoryId);
    } catch (error) {
      setRequestError(
        error?.response?.data?.message || 'Không thể xóa sản phẩm.',
      );
    }
  };

  return (
    <div className="space-y-6">
      <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-6">
          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5 shadow-glow backdrop-blur-2xl">
            <div className="text-sm text-slate-400">Admin inventory</div>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Quản lý sản phẩm
            </h1>
            <p className="mt-4 text-sm leading-6 text-slate-300">
              Sản phẩm cần thuộc một danh mục và có ảnh flat lay để dùng cho
              luồng thử đồ ở các sprint sau.
            </p>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5 shadow-glow backdrop-blur-2xl">
            {requestError ? (
              <div className="mb-4 rounded-2xl border border-rose-400/20 bg-rose-400/10 p-4 text-sm text-rose-100">
                {requestError}
              </div>
            ) : null}

            {notice ? (
              <div className="mb-4 rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-4 text-sm text-emerald-100">
                {notice}
              </div>
            ) : null}

            {categories.length === 0 && !loading ? (
              <div className="mb-4 rounded-2xl border border-amber-400/20 bg-amber-400/10 p-4 text-sm text-amber-100">
                Hãy tạo danh mục trước khi thêm sản phẩm.
              </div>
            ) : null}

            <ProductForm
              key={editingProduct?.id || 'new-product'}
              categories={categories}
              product={editingProduct}
              onCancel={() => setEditingProduct(null)}
              onSubmitProduct={handleSubmitProduct}
            />
          </div>
        </div>

        <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5 shadow-glow backdrop-blur-2xl">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="text-sm text-slate-400">Product list</div>
              <div className="mt-1 text-xl font-semibold text-white">
                {products.length} sản phẩm
              </div>
              <div className="mt-1 text-xs text-slate-500">
                {selectedCategoryName}
              </div>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <select
                value={selectedCategoryId}
                onChange={handleFilterChange}
                className="rounded-full border border-white/10 bg-slate-950/70 px-4 py-2.5 text-sm text-white outline-none transition focus:border-cyan-300/50"
              >
                <option value="">Tất cả danh mục</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => loadProducts(selectedCategoryId)}
                disabled={loading}
                className="inline-flex items-center justify-center rounded-full bg-white/10 px-4 py-2.5 text-sm font-semibold text-slate-100 transition hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Làm mới
              </button>
            </div>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-5 text-sm text-slate-300">
              Đang tải sản phẩm...
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 bg-slate-950/40 p-6 text-sm text-slate-300">
              Chưa có sản phẩm nào trong bộ lọc hiện tại.
            </div>
          ) : (
            <div className="grid gap-4">
              {products.map((product) => (
                <article
                  key={product.id}
                  className="grid gap-4 rounded-2xl border border-white/10 bg-slate-950/50 p-4 sm:grid-cols-[120px_1fr]"
                >
                  <div className="overflow-hidden rounded-2xl border border-white/10 bg-slate-950/70">
                    <img
                      src={resolvePhotoUrl(product)}
                      alt={product.name}
                      className="h-32 w-full object-contain"
                    />
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <h2 className="text-base font-semibold text-white">
                          {product.name}
                        </h2>
                        <div className="mt-1 text-sm text-slate-400">
                          {product.category?.name || 'Chưa có danh mục'}
                        </div>
                        <div className="mt-2 text-lg font-semibold text-cyan-100">
                          {formatPrice(product.price)}
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingProduct(product)}
                          disabled={editingProduct?.id === product.id}
                          className="rounded-full bg-white/10 px-3 py-2 text-xs font-semibold text-slate-100 transition hover:bg-white/15 disabled:opacity-60"
                        >
                          Sửa
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(product)}
                          className="rounded-full bg-rose-400/10 px-3 py-2 text-xs font-semibold text-rose-100 transition hover:bg-rose-400/20"
                        >
                          Xóa
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default ProductPage;
