import { useEffect } from 'react';

import { useForm } from 'react-hook-form';

function CategoryForm({ category, onCancel, onSubmitCategory }) {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: category?.name || '',
    },
  });

  useEffect(() => {
    reset({
      name: category?.name || '',
    });
  }, [category, reset]);

  const submit = handleSubmit(async (values) => {
    try {
      await onSubmitCategory({
        name: values.name.trim(),
      });

      if (!category) {
        reset({ name: '' });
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
          <span className="mb-2 block text-sm text-slate-300">Tên danh mục</span>
          <input
            type="text"
            className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300/50"
            placeholder="Ví dụ: Áo thun"
            {...register('name', {
              required: 'Tên danh mục là bắt buộc',
              minLength: {
                value: 2,
                message: 'Tên danh mục phải có ít nhất 2 ký tự',
              },
              maxLength: {
                value: 80,
                message: 'Tên danh mục không được vượt quá 80 ký tự',
              },
              validate: (value) =>
                value.trim().length > 0 || 'Tên danh mục là bắt buộc',
            })}
          />
        </label>
        {errors.name ? (
          <span className="mt-2 block text-sm text-rose-300">
            {errors.name.message}
          </span>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center rounded-full bg-cyan-300 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting
            ? 'Đang lưu...'
            : category
              ? 'Cập nhật danh mục'
              : 'Thêm danh mục'}
        </button>
        {category ? (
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

export default CategoryForm;
