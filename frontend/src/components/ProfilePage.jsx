import { useCallback, useEffect, useState } from 'react';

import { useForm } from 'react-hook-form';

import { useApp } from '../context/AppContext';

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api';
const uploadBaseUrl = apiBaseUrl.replace(/\/api\/?$/, '');

function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

function resolvePhotoUrl(profile) {
  if (!profile?.fullBodyPhotoPath) {
    return '';
  }

  if (profile.fullBodyPhotoUrl) {
    return profile.fullBodyPhotoUrl;
  }

  if (
    profile.fullBodyPhotoPath.startsWith('http://') ||
    profile.fullBodyPhotoPath.startsWith('https://')
  ) {
    return profile.fullBodyPhotoPath;
  }

  return `${uploadBaseUrl}/uploads/${profile.fullBodyPhotoPath}`;
}

function Surface({ className, children }) {
  return (
    <div
      className={cn(
        'rounded-[2rem] border border-white/10 bg-white/5 p-5 shadow-glow backdrop-blur-2xl',
        className,
      )}
    >
      {children}
    </div>
  );
}

function Badge({ tone = 'slate', children }) {
  const toneClasses = {
    slate: 'bg-slate-100/10 text-slate-200 ring-white/10',
    teal: 'bg-cyan-400/10 text-cyan-100 ring-cyan-300/20',
    amber: 'bg-amber-400/10 text-amber-100 ring-amber-300/20',
    emerald: 'bg-emerald-400/10 text-emerald-100 ring-emerald-300/20',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ring-1',
        toneClasses[tone],
      )}
    >
      {children}
    </span>
  );
}

function Button({ variant = 'primary', className, children, ...props }) {
  const variants = {
    primary:
      'bg-cyan-300 text-slate-950 hover:bg-cyan-200 focus-visible:outline-cyan-200',
    secondary:
      'bg-white/10 text-slate-100 hover:bg-white/15 focus-visible:outline-slate-200',
    ghost:
      'bg-transparent text-slate-200 hover:bg-white/10 focus-visible:outline-slate-200',
  };

  return (
    <button
      className={cn(
        'inline-flex items-center justify-center rounded-full px-4 py-2.5 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2',
        variants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

function LinkButton({ variant = 'ghost', className, children, ...props }) {
  return (
    <a
      className={cn(
        'inline-flex items-center justify-center rounded-full px-4 py-2.5 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2',
        variant === 'primary' &&
          'bg-cyan-300 text-slate-950 hover:bg-cyan-200 focus-visible:outline-cyan-200',
        variant === 'secondary' &&
          'bg-white/10 text-slate-100 hover:bg-white/15 focus-visible:outline-slate-200',
        variant === 'ghost' &&
          'bg-transparent text-slate-200 hover:bg-white/10 focus-visible:outline-slate-200',
        className,
      )}
      {...props}
    >
      {children}
    </a>
  );
}

function navigate(path) {
  if (window.location.pathname === path) return;
  window.history.pushState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

function StatPill({ label, value, hint }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-4">
      <div className="text-xs uppercase tracking-[0.24em] text-slate-400">
        {label}
      </div>
      <div className="mt-2 text-2xl font-semibold text-white">{value}</div>
      <div className="mt-1 text-sm text-slate-400">{hint}</div>
    </div>
  );
}

function ProfilePage() {
  const { session, logout, getProfile, updateProfile } = useApp();
  const [profileData, setProfileData] = useState(null);
  const [notice, setNotice] = useState('');
  const [requestError, setRequestError] = useState('');
  const [loading, setLoading] = useState(true);

  // Fetch profile on mount
  useEffect(() => {
    const fetchProfile = async () => {
      if (!session.token) return;
      try {
        const data = await getProfile(session.token);
        setProfileData(data.profile || null);
      } catch {
        setRequestError('Không thể tải thông tin hồ sơ.');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [session.token]);

  const {
    register: registerField,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      heightCm: '',
      weightKg: '',
    },
  });

  // Populate form when profile data loads
  useEffect(() => {
    if (profileData) {
      reset({
        heightCm: profileData.heightCm?.toString() || '',
        weightKg: profileData.weightKg?.toString() || '',
      });
    } else {
      reset({ heightCm: '', weightKg: '' });
    }
  }, [profileData, reset]);

  // Handle file selection for preview
  const [photoPreview, setPhotoPreview] = useState(null);

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      setError('photo', {
        type: 'manual',
        message: 'Chỉ chấp nhận định dạng JPEG hoặc PNG',
      });
      setRequestError('Định dạng ảnh không được hỗ trợ. Chỉ chấp nhận JPEG hoặc PNG.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('photo', {
        type: 'manual',
        message: 'Ảnh không được vượt quá 5MB',
      });
      setRequestError('Kích thước ảnh vượt quá giới hạn. Tối đa 5MB.');
      return;
    }
    setPhotoPreview(file);
    setNotice(null);
    setRequestError('');
  };

  const onSubmit = handleSubmit(async (values) => {
    setNotice('');
    setRequestError('');

    try {
      const formData = new FormData();
      if (values.heightCm && values.heightCm !== '') {
        formData.append('heightCm', values.heightCm);
      }
      if (values.weightKg && values.weightKg !== '') {
        formData.append('weightKg', values.weightKg);
      }
      if (photoPreview) {
        formData.append('photo', photoPreview, photoPreview.name);
      }

      const data = await updateProfile(formData, session.token);
      setNotice(data.message || 'Cập nhật hồ sơ thành công.');
      setPhotoPreview(null);
      // Refresh profile data
      const freshData = await getProfile(session.token);
      setProfileData(freshData.profile || null);
      reset({
        heightCm: (freshData.profile?.heightCm ?? '').toString(),
        weightKg: (freshData.profile?.weightKg ?? '').toString(),
      });
    } catch (error) {
      const fieldErrors = error?.response?.data?.errors || {};
      Object.entries(fieldErrors).forEach(([field, message]) => {
        setError(field, { type: 'server', message });
      });
      setRequestError(
        error?.response?.data?.message || 'Đã xảy ra lỗi khi cập nhật hồ sơ.',
      );
    }
  });

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (!session.user) {
    return (
      <div className="space-y-6">
        <Surface className="space-y-5 text-center py-12">
          <Badge tone="amber">⚠️ Auth required</Badge>
          <h2 className="mt-4 text-xl font-semibold text-white">
            Vui lòng đăng nhập để xem hồ sơ
          </h2>
          <p className="text-sm text-slate-300">
            Bạn cần có tài khoản hợp lệ để cập nhật thông tin cá nhân.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <LinkButton
              variant="secondary"
              href="/login"
              onClick={(event) => {
                event.preventDefault();
                navigate('/login');
              }}
            >
              Đăng nhập
            </LinkButton>
            <LinkButton
              variant="primary"
              href="/register"
              onClick={(event) => {
                event.preventDefault();
                navigate('/register');
              }}
            >
              Đăng ký ngay
            </LinkButton>
          </div>
        </Surface>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <Surface className="space-y-5">
          <Badge tone="teal">US-02</Badge>
          <div>
            <h1 className="max-w-xl text-4xl font-semibold tracking-tight text-white">
              Cập nhật hồ sơ cá nhân
            </h1>
            <p className="mt-4 text-base leading-7 text-slate-300">
              Hoàn thiện thông tin chiều cao, cân nặng và ảnh toàn thân để hệ
              thống sử dụng làm mẫu thử đồ ở các tính năng tiếp theo.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <StatPill label="User" value={session.user.email.split('@')[0]} hint="Đang đăng nhập" />
            <StatPill label="Status" value={profileData ? 'Complete' : 'Incomplete'} hint={profileData ? 'Hồ sơ đã có dữ liệu' : 'Chưa cập nhật thông tin'} />
          </div>
        </Surface>

        <form className="space-y-5" noValidate onSubmit={onSubmit}>
          <Surface className="space-y-5">
            {/* Photo upload */}
            <div>
              <label className="block">
                <span className="mb-2 block text-sm text-slate-300">
                  Ảnh toàn thân (tùy chọn)
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png"
                  onChange={handlePhotoChange}
                  className="block w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 file:mr-4 file:border-0 file:bg-cyan-300 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-slate-950 hover:file:bg-cyan-200"
                />
                {errors.photo ? (
                  <span className="mt-2 block text-sm text-rose-300">
                    {errors.photo.message}
                  </span>
                ) : null}
              </label>

              {/* Photo preview */}
              {photoPreview && (
                <div className="mt-4 flex justify-center">
                  <img
                    src={URL.createObjectURL(photoPreview)}
                    alt="Preview"
                    className="h-64 rounded-2xl border border-white/10 object-contain shadow-lg"
                  />
                </div>
              )}

              {/* Current photo from profile */}
              {profileData?.fullBodyPhotoPath && !photoPreview && (
                <div className="mt-4 flex justify-center">
                  <img
                    src={resolvePhotoUrl(profileData)}
                    alt="Current full body photo"
                    className="h-64 rounded-2xl border border-white/10 object-contain shadow-lg"
                  />
                </div>
              )}

              <span className="mt-2 block text-xs text-slate-400">
                Định dạng: JPEG, PNG. Tối đa 5MB.
              </span>
            </div>

            {/* Height */}
            <label className="block">
              <span className="mb-2 block text-sm text-slate-300">
                Chiều cao (cm)
              </span>
              <input
                type="number"
                step="0.1"
                min="0"
                placeholder="170.5"
                className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300/50"
                {...registerField('heightCm', {
                  validate: (value) => {
                    if (!value || value === '') return true;
                    const num = parseFloat(value);
                    return !isNaN(num) && num > 0 ? true : 'Chiều cao phải là số dương';
                  },
                })}
              />
              {errors.heightCm ? (
                <span className="mt-2 block text-sm text-rose-300">
                  {errors.heightCm.message}
                </span>
              ) : null}
            </label>

            {/* Weight */}
            <label className="block">
              <span className="mb-2 block text-sm text-slate-300">
                Cân nặng (kg)
              </span>
              <input
                type="number"
                step="0.1"
                min="0"
                placeholder="65.0"
                className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300/50"
                {...registerField('weightKg', {
                  validate: (value) => {
                    if (!value || value === '') return true;
                    const num = parseFloat(value);
                    return !isNaN(num) && num > 0 ? true : 'Cân nặng phải là số dương';
                  },
                })}
              />
              {errors.weightKg ? (
                <span className="mt-2 block text-sm text-rose-300">
                  {errors.weightKg.message}
                </span>
              ) : null}
            </label>

            {/* Messages */}
            {requestError && (
              <div className="rounded-2xl border border-rose-400/20 bg-rose-400/10 p-4 text-sm text-rose-100">
                {requestError}
              </div>
            )}

            {notice && (
              <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-4 text-sm text-emerald-100">
                {notice}
              </div>
            )}

            {/* Submit button */}
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Đang lưu...' : 'Lưu hồ sơ'}
            </Button>
          </Surface>

          {/* Logout */}
          <div className="flex justify-center">
            <Button variant="ghost" onClick={handleLogout}>
              Đăng xuất
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default ProfilePage;
