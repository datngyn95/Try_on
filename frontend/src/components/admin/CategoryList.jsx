function CategoryList({ categories, editingId, loading, onEdit, onDelete }) {
  if (loading) {
    return (
      <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-5 text-sm text-slate-300">
        Đang tải danh mục...
      </div>
    );
  }

  if (categories.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-white/15 bg-slate-950/40 p-6 text-sm text-slate-300">
        Chưa có danh mục nào. Hãy thêm danh mục đầu tiên để bắt đầu phân loại sản phẩm.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10">
      <div className="grid grid-cols-[1fr_auto] gap-4 bg-slate-950/80 px-4 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-slate-400 sm:grid-cols-[1fr_120px_180px]">
        <div>Tên danh mục</div>
        <div className="hidden sm:block">Sản phẩm</div>
        <div className="text-right">Thao tác</div>
      </div>

      <div className="divide-y divide-white/10">
        {categories.map((category) => (
          <div
            key={category.id}
            className="grid grid-cols-[1fr_auto] items-center gap-4 bg-slate-950/50 px-4 py-4 sm:grid-cols-[1fr_120px_180px]"
          >
            <div>
              <div className="font-semibold text-white">{category.name}</div>
              <div className="mt-1 text-xs text-slate-500 sm:hidden">
                {category.productCount} sản phẩm
              </div>
            </div>
            <div className="hidden text-sm text-slate-300 sm:block">
              {category.productCount}
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => onEdit(category)}
                className="rounded-full bg-white/10 px-3 py-2 text-xs font-semibold text-slate-100 transition hover:bg-white/15 disabled:opacity-60"
                disabled={editingId === category.id}
              >
                Sửa
              </button>
              <button
                type="button"
                onClick={() => onDelete(category)}
                className="rounded-full bg-rose-400/10 px-3 py-2 text-xs font-semibold text-rose-100 transition hover:bg-rose-400/20"
              >
                Xóa
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default CategoryList;
