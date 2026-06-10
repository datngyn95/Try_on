import { useEffect, useState } from 'react';

import { useForm } from 'react-hook-form';

function ProductForm({ categories, product, onCancel, onSubmitProduct }) {
  const [previewUrl, setPreviewUrl] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: product?.name || '',
      price: product?.price || '',
      categoryId: product?.categoryId || '',
      flatLayPhoto: null,
    },
  });

  const selectedFiles = watch('flatLayPhoto');
  const selectedFile = selectedFiles?.[0];

  useEffect(() => {
    reset({
      name: product?.name || '',
      price: product?.price || '',
      categoryId: product?.categoryId || '',
      flatLayPhoto: null,
    });
    setPreviewUrl('');
  }, [product, reset]);

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl('');
      return undefined;
    }

    const nextPreviewUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl(nextPreviewUrl);

    return () => {
      URL.revokeObjectURL(nextPreviewUrl);
    };
  }, [selectedFile]);

  const submit = handleSubmit(async (values) => {
    try {
      const formData = new FormData();
      formData.append('name', values.name.trim());
      formData.append('price', values.price);
      formData.append('categoryId', values.categoryId);

      if (values.flatLayPhoto?.[0]) {
        formData.append('flatLayPhoto', values.flatLayPhoto[0]);
      }

      await onSubmitProduct(formData);

      if (!product) {
        reset({
          name: '',
          price: '',
          categoryId: '',
          flatLayPhoto: null,
        });
        setPreviewUrl('');
      }
    } catch (error) {
      const fieldErrors = error?.response?.data?.errors || {};

      Object.entries(fieldErrors).forEach(([field, message]) => {
        setError(field, {
          type: 'server',
          message,
        });
      });
    }
  });

  return (
    <form className="space-y-4" noValidate onSubmit={submit}>
      <div>
        <label className="block">
          <span className="mb-2 block text-sm text-slate-300">Tên sản phẩm</span>
          <input
            type="text"
            className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300/50"
            placeholder="Ví dụ: Áo thun basic trắng"
            {...register('name', {
              required: 'Tên sản phẩm là bắt buộc',
              minLength: {
                value: 2,
                message: 'Tên sản phẩm phải có ít nhất 2 ký tự',
              },
              maxLength: {
                value: 120,
                message: 'Tên sản phẩm không được vượt quá 120 ký tự',
              },
              validate: (value) =>
                value.trim().length > 0 || 'Tên sản phẩm là bắt buộc',
            })}
          />
        </label>
        {errors.name ? (
          <span className="mt-2 block text-sm text-rose-300">
            {errors.name.message}
          </span>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block">
            <span className="mb-2 block text-sm text-slate-300">Giá</span>
            <input
              type="number"
              min="0"
              step="1000"
              className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300/50"
              placeholder="299000"
              {...register('price', {
                required: 'Giá sản phẩm là bắt buộc',
                valueAsNumber: true,
                validate: (value) =>
                  Number.isFinite(value) && value > 0
                    ? true
                    : 'Giá sản phẩm phải lớn hơn 0',
              })}
            />
          </label>
          {errors.price ? (
            <span className="mt-2 block text-sm text-rose-300">
              {errors.price.message}
            </span>
          ) : null}
        </div>

        <div>
          <label className="block">
            <span className="mb-2 block text-sm text-slate-300">Danh mục</span>
            <select
              className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-300/50"
              {...register('categoryId', {
                required: 'Danh mục là bắt buộc',
              })}
            >
              <option value="">Chọn danh mục</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
          {errors.categoryId ? (
            <span className="mt-2 block text-sm text-rose-300">
              {errors.categoryId.message}
            </span>
          ) : null}
        </div>
      </div>

      <div>
        <label className="block">
          <span className="mb-2 block text-sm text-slate-300">
            Ảnh flat lay {product ? '(chọn ảnh mới nếu muốn thay)' : ''}
          </span>
          <input
            type="file"
            accept="image/jpeg,image/png"
            className="block w-full cursor-pointer rounded-2xl border border-white/10 bg-slate-950/70 text-sm text-slate-300 file:mr-4 file:border-0 file:bg-white/10 file:px-4 file:py-3 file:text-sm file:font-semibold file:text-slate-100 hover:file:bg-white/15"
            {...register('flatLayPhoto', {
              validate: (files) => {
                if (product && !files?.[0]) {
                  return true;
                }

                const file = files?.[0];

                if (!file) {
                  return 'Ảnh flat lay là bắt buộc';
                }

                if (!['image/jpeg', 'image/png'].includes(file.type)) {
                  return 'Chỉ chấp nhận định dạng JPEG hoặc PNG';
                }

                return file.size <= 5 * 1024 * 1024 || 'Ảnh không được vượt quá 5MB';
              },
            })}
          />
        </label>
        {errors.flatLayPhoto ? (
          <span className="mt-2 block text-sm text-rose-300">
            {errors.flatLayPhoto.message}
          </span>
        ) : null}

        {previewUrl ? (
          <div className="mt-4 overflow-hidden rounded-2xl border border-white/10 bg-slate-950/60">
            <img
              src={previewUrl}
              alt="Preview ảnh flat lay"
              className="h-56 w-full object-contain"
            />
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={isSubmitting || categories.length === 0}
          className="inline-flex items-center justify-center rounded-full bg-cyan-300 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting
            ? 'Đang lưu...'
            : product
              ? 'Cập nhật sản phẩm'
              : 'Thêm sản phẩm'}
        </button>
        {product ? (
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center justify-center rounded-full bg-white/10 px-4 py-2.5 text-sm font-semibold text-slate-100 transition hover:bg-white/15"
          >
            Hủy sửa
          </button>
        ) : null}
      </div>
    </form>
  );
}

export default ProductForm;
