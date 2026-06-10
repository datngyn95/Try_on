import { useEffect, useMemo, useState } from 'react';

import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { useForm } from 'react-hook-form';

import { useApp } from './context/AppContext';

import ProfilePage from './components/ProfilePage';
import TryOnPage from './components/TryOnPage';
import CategoryForm from './components/admin/CategoryForm';
import CategoryList from './components/admin/CategoryList';
import ProductPage from './components/admin/ProductPage';

dayjs.extend(relativeTime);

const landingBenefits = [
  {
    title: 'Xem trước trang phục theo bối cảnh thật',
    description:
      'Khách hàng có thể hình dung bộ đồ sẽ trông như thế nào trước khi mua, giảm cảm giác rủi ro khi đặt hàng online.',
  },
  {
    title: 'Trải nghiệm nhanh trên mobile và desktop',
    description:
      'Giao diện tối ưu cho cả màn hình nhỏ lẫn lớn, giúp người dùng tiếp cận ứng dụng ngay từ lần truy cập đầu tiên.',
  },
  {
    title: 'Sẵn sàng cho các sprint tiếp theo',
    description:
      'Landing page, auth flow và nền tảng kỹ thuật được tách rõ để dễ mở rộng sang hồ sơ người dùng và luồng thử đồ.',
  },
];

const productSteps = [
  {
    label: '01',
    title: 'Đăng ký hoặc đăng nhập',
    description: 'Bắt đầu bằng việc tạo tài khoản hoặc đăng nhập vào hệ thống.',
  },
  {
    label: '02',
    title: 'Cập nhật hồ sơ cơ bản',
    description: 'Hoàn thiện ảnh chân dung, chiều cao và cân nặng để hệ thống dùng làm mẫu.',
  },
  {
    label: '03',
    title: 'Trải nghiệm thử đồ',
    description: 'Các sprint sau sẽ tận dụng hồ sơ này để hiển thị trang phục lên người dùng.',
  },
];

function cn(...classes) {
  return classes.filter(Boolean).join(' ');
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
  if (window.location.pathname === path) {
    return;
  }

  window.history.pushState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

function usePathname() {
  const [pathname, setPathname] = useState(() => window.location.pathname);

  useEffect(() => {
    const handlePopState = () => {
      setPathname(window.location.pathname);
    };

    window.addEventListener('popstate', handlePopState);

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  return pathname;
}

function AppHeader({ pathname, session }) {
  const { health } = useApp();
  const isAuthPage = pathname === '/login' || pathname === '/register';
  const checkedAt = health.checkedAt ? dayjs(health.checkedAt) : null;

  return (
    <header className="flex flex-col gap-4 rounded-[2rem] border border-white/10 bg-white/5 px-5 py-4 shadow-glow backdrop-blur-2xl sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="text-left"
        >
          <div className="text-xs uppercase tracking-[0.34em] text-cyan-200/80">
            Try-on
          </div>
          <div className="mt-1 text-lg font-semibold text-white">
            Virtual try-on platform
          </div>
        </button>

        <Badge tone={health.status === 'ok' ? 'emerald' : 'amber'}>
          {health.status === 'ok' ? 'API online' : 'API checking'}
        </Badge>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {checkedAt ? (
          <span className="text-sm text-slate-400">
            Updated {checkedAt.fromNow()}
          </span>
        ) : null}
        {session.user && !isAuthPage ? (
          <>
            {session.user.role === 'ADMIN' ? (
              <>
                <LinkButton variant="ghost" href="/admin/categories" onClick={(event) => {
                  event.preventDefault();
                  navigate('/admin/categories');
                }}>
                  Danh mục
                </LinkButton>
                <LinkButton variant="ghost" href="/admin/products" onClick={(event) => {
                  event.preventDefault();
                  navigate('/admin/products');
                }}>
                  Sản phẩm
                </LinkButton>
              </>
            ) : null}
            {session.user.role === 'CUSTOMER' ? (
              <LinkButton variant="ghost" href="/try-on" onClick={(event) => {
                event.preventDefault();
                navigate('/try-on');
              }}>
                Thử đồ
              </LinkButton>
            ) : null}
            <LinkButton variant="ghost" href="/profile" onClick={(event) => {
              event.preventDefault();
              navigate('/profile');
            }}>
              Hồ sơ
            </LinkButton>
          </>
        ) : null}
        {isAuthPage ? (
          <LinkButton variant="ghost" href="/" onClick={(event) => {
            event.preventDefault();
            navigate('/');
          }}>
            Về trang chủ
          </LinkButton>
        ) : null}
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
          Đăng ký
        </LinkButton>
      </div>
    </header>
  );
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

function LandingPage() {
  const { health } = useApp();
  const online = health.status === 'ok';

  return (
    <div className="space-y-6">
      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <Surface className="relative overflow-hidden p-7 sm:p-9">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(34,_211,_238,_0.16),_transparent_38%),radial-gradient(circle_at_bottom_left,_rgba(251,_191,_36,_0.14),_transparent_30%)]" />
          <div className="relative">
            <div className="flex flex-wrap items-center gap-3">
              <Badge tone="teal">US-00</Badge>
              <Badge tone={online ? 'emerald' : 'amber'}>
                {online ? 'Backend sẵn sàng' : 'Đang kiểm tra backend'}
              </Badge>
            </div>

            <h1 className="mt-6 max-w-2xl text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Thử đồ trực tuyến trước khi quyết định mua.
            </h1>
            <p className="mt-3 text-sm text-slate-500">Designed &amp; built by Dat Nguyen</p>
            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
              Try-on giúp khách truy cập hiểu sản phẩm nhanh hơn, xem trước lợi
              ích của virtual try-on và bắt đầu luồng đăng ký hoặc đăng nhập từ
              một landing page rõ ràng, gọn và tối ưu cho mobile.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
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
            </div>

            <div className="mt-10 grid gap-3 sm:grid-cols-3">
              <StatPill
                label="Mục tiêu"
                value="Fast"
                hint="Giúp người dùng hiểu giá trị sản phẩm trong vài giây"
              />
              <StatPill
                label="Trải nghiệm"
                value="Clear"
                hint="Có CTA rõ ràng dẫn thẳng sang màn hình đăng ký / đăng nhập"
              />
              <StatPill
                label="Thiết bị"
                value="Responsive"
                hint="Hiển thị tốt trên desktop và mobile"
              />
            </div>
          </div>
        </Surface>

        <div className="grid gap-6">
          <Surface className="space-y-4">
            <div className="text-sm text-slate-400">Why Try-on</div>
            <div className="space-y-4">
              {landingBenefits.map((benefit) => (
                <div
                  key={benefit.title}
                className="rounded-2xl border border-white/10 bg-slate-950/60 p-4"
                >
                  <div className="text-sm font-semibold text-cyan-100">
                    {benefit.title}
                  </div>
                  <p className="mt-2 text-sm leading-6 text-slate-300">
                    {benefit.description}
                  </p>
                </div>
              ))}
            </div>
          </Surface>

          <Surface className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-sm text-slate-400">Backend status</div>
                <div className="mt-1 text-xl font-semibold text-white">
                  Live health check
                </div>
              </div>
              <Badge tone={online ? 'emerald' : 'amber'}>
                {health.status}
              </Badge>
            </div>
            <p className="text-sm leading-6 text-slate-300">
              {health.message}
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <StatPill
                label="Service"
                value={health.data?.service || 'try-on-api'}
                hint="Express endpoint exposed at /api/health"
              />
              <StatPill
                label="Database"
                value={health.data?.database?.status || 'pending'}
                hint="Prisma + PostgreSQL ready for next sprint"
              />
            </div>
          </Surface>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {productSteps.map((step) => (
          <Surface key={step.label} className="space-y-4">
            <div className="text-xs uppercase tracking-[0.34em] text-cyan-200/80">
              {step.label}
            </div>
            <div className="text-lg font-semibold text-white">{step.title}</div>
            <p className="text-sm leading-6 text-slate-300">{step.description}</p>
          </Surface>
        ))}
      </section>
    </div>
  );
}

function AuthPanel({ initialMode = 'login' }) {
  const { login, register, session, logout } = useApp();
  const [mode, setMode] = useState(initialMode);
  const [notice, setNotice] = useState('');
  const [requestError, setRequestError] = useState('');

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  const {
    register: registerField,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
    watch,
  } = useForm({
    defaultValues: {
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const title = useMemo(
    () => (mode === 'login' ? 'Đăng nhập' : 'Tạo tài khoản'),
    [mode],
  );

  const onSubmit = handleSubmit(async (values) => {
    setNotice('');
    setRequestError('');

    try {
      if (mode === 'login') {
        const result = await login({
          email: values.email,
          password: values.password,
        });
        setNotice(result.message || 'Đăng nhập thành công.');
      } else {
        const result = await register({
          email: values.email,
          password: values.password,
          confirmPassword: values.confirmPassword,
        });
        setNotice(result.message || 'Đăng ký thành công. Hãy đăng nhập để tiếp tục.');
        reset({
          email: values.email,
          password: '',
          confirmPassword: '',
        });
        navigate('/login');
      }
    } catch (error) {
      const fieldErrors = error?.response?.data?.errors || {};

      Object.entries(fieldErrors).forEach(([field, message]) => {
        setError(field, {
          type: 'server',
          message,
        });
      });

      setRequestError(
        error?.response?.data?.message || 'Đã xảy ra lỗi khi gửi yêu cầu.',
      );
    }
  });

  return (
    <Surface className="space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-sm text-slate-400">Access layer</div>
          <h2 className="mt-1 text-xl font-semibold text-white">{title}</h2>
        </div>
        <div className="flex rounded-full border border-white/10 bg-slate-950/80 p-1 text-sm">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              navigate('/login');
            }}
            className={cn(
              'rounded-full px-3 py-1.5 transition',
              mode === 'login'
                ? 'bg-white text-slate-950'
                : 'text-slate-400 hover:text-white',
            )}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              navigate('/register');
            }}
            className={cn(
              'rounded-full px-3 py-1.5 transition',
              mode === 'register'
                ? 'bg-white text-slate-950'
                : 'text-slate-400 hover:text-white',
            )}
          >
            Register
          </button>
        </div>
      </div>

      {session.user ? (
        <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-4 text-sm text-emerald-100">
          <div className="font-semibold text-white">Session active</div>
          <div className="mt-1">
            Signed in as <span className="font-medium">{session.user.email}</span>
          </div>
          <Button variant="secondary" className="mt-4" onClick={logout}>
            Logout
          </Button>
        </div>
      ) : null}

      <form className="space-y-4" noValidate onSubmit={onSubmit}>
        <label className="block">
          <span className="mb-2 block text-sm text-slate-300">Email</span>
          <input
            type="email"
            autoComplete="email"
            className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300/50"
            placeholder="you@example.com"
            {...registerField('email', {
              required: 'Email là bắt buộc',
              pattern: {
                value: /^\S+@\S+$/i,
                message: 'Email không đúng định dạng',
              },
            })}
          />
          {errors.email ? (
            <span className="mt-2 block text-sm text-rose-300">
              {errors.email.message}
            </span>
          ) : null}
        </label>

        <label className="block">
          <span className="mb-2 block text-sm text-slate-300">Password</span>
          <input
            type="password"
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300/50"
            placeholder="••••••••"
            {...registerField('password', {
              required: 'Mật khẩu là bắt buộc',
              minLength: {
                value: 8,
                message: 'Mật khẩu phải có ít nhất 8 ký tự',
              },
              maxLength: {
                value: 72,
                message: 'Mật khẩu không được vượt quá 72 ký tự',
              },
              validate: (value) => {
                if (mode !== 'register') {
                  return true;
                }

                return /[A-Za-z]/.test(value) && /\d/.test(value)
                  ? true
                  : 'Mật khẩu phải bao gồm chữ cái và chữ số';
              },
            })}
          />
          {mode === 'register' ? (
            <span className="mt-2 block text-xs text-slate-400">
              Tối thiểu 8 ký tự, bao gồm ít nhất một chữ cái và một chữ số.
            </span>
          ) : null}
          {errors.password ? (
            <span className="mt-2 block text-sm text-rose-300">
              {errors.password.message}
            </span>
          ) : null}
        </label>

        {mode === 'register' ? (
          <label className="block">
            <span className="mb-2 block text-sm text-slate-300">
              Confirm password
            </span>
            <input
              type="password"
              autoComplete="new-password"
              className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300/50"
              placeholder="••••••••"
              {...registerField('confirmPassword', {
                required: 'Vui lòng xác nhận mật khẩu',
                validate: (value) =>
                  value === watch('password') || 'Mật khẩu xác nhận không khớp',
              })}
            />
            {errors.confirmPassword ? (
              <span className="mt-2 block text-sm text-rose-300">
                {errors.confirmPassword.message}
              </span>
            ) : null}
          </label>
        ) : null}

        {requestError ? (
          <div className="rounded-2xl border border-rose-400/20 bg-rose-400/10 p-4 text-sm text-rose-100">
            {requestError}
          </div>
        ) : null}

        {notice ? (
          <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-4 text-sm text-emerald-100">
            {notice}
          </div>
        ) : null}

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Submitting...' : title}
        </Button>
      </form>
    </Surface>
  );
}

function AuthPage() {
  const pathname = usePathname();
  const initialMode = pathname === '/register' ? 'register' : 'login';

  return (
    <div className="space-y-6">
      <section className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <Surface className="space-y-5">
          <Badge tone="teal">Getting started</Badge>
          <div>
            <h1 className="max-w-xl text-4xl font-semibold tracking-tight text-white">
              Bắt đầu hành trình Try-on trong vài bước đơn giản.
            </h1>
            <p className="mt-4 text-base leading-7 text-slate-300">
              Màn hình đăng nhập và đăng ký được tách riêng để phù hợp với
              landing page. Điều này giúp người dùng đi thẳng vào đúng tác vụ
              cần thực hiện mà không bị nhiễu bởi các thành phần giới thiệu.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <StatPill
              label="Next step"
              value="Profile"
              hint="Sẽ dùng cho sprint sau"
            />
            <StatPill
              label="Auth"
              value="Secure"
              hint="Email, password, JWT đã sẵn sàng"
            />
          </div>
        </Surface>

        <AuthPanel initialMode={initialMode} />
      </section>
    </div>
  );
}

function AdminCategoryPage() {
  const {
    session,
    getCategories,
    createCategory,
    updateCategory,
    deleteCategory,
  } = useApp();
  const [categories, setCategories] = useState([]);
  const [editingCategory, setEditingCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [requestError, setRequestError] = useState('');
  const [notice, setNotice] = useState('');

  const loadCategories = async () => {
    setLoading(true);
    setRequestError('');

    try {
      const data = await getCategories();
      setCategories(data.categories || []);
    } catch (error) {
      setRequestError(
        error?.response?.data?.message || 'Không thể tải danh sách danh mục.',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleSubmitCategory = async (payload) => {
    setRequestError('');
    setNotice('');

    try {
      const result = editingCategory
        ? await updateCategory(editingCategory.id, payload, session.token)
        : await createCategory(payload, session.token);

      setNotice(result.message || 'Đã lưu danh mục.');
      setEditingCategory(null);
      await loadCategories();
    } catch (error) {
      setRequestError(
        error?.response?.data?.message || 'Không thể lưu danh mục.',
      );
      throw error;
    }
  };

  const handleDelete = async (category) => {
    const confirmed = window.confirm(`Xóa danh mục "${category.name}"?`);

    if (!confirmed) {
      return;
    }

    setRequestError('');
    setNotice('');

    try {
      const result = await deleteCategory(category.id, session.token);
      setNotice(result.message || 'Đã xóa danh mục.');
      if (editingCategory?.id === category.id) {
        setEditingCategory(null);
      }
      await loadCategories();
    } catch (error) {
      setRequestError(
        error?.response?.data?.message || 'Không thể xóa danh mục.',
      );
    }
  };

  return (
    <div className="space-y-6">
      <section className="grid gap-6 lg:grid-cols-[0.88fr_1.12fr]">
        <Surface className="space-y-5">
          <div>
            <div className="text-sm text-slate-400">Admin inventory</div>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Quản lý danh mục sản phẩm
            </h1>
            <p className="mt-4 text-sm leading-6 text-slate-300">
              Danh mục giúp phân loại quần áo cho màn hình quản lý sản phẩm ở
              sprint này. Admin có thể thêm, sửa và xóa danh mục chưa có sản
              phẩm liên quan.
            </p>
          </div>

          {requestError ? (
            <div className="rounded-2xl border border-rose-400/20 bg-rose-400/10 p-4 text-sm text-rose-100">
              {requestError}
            </div>
          ) : null}

          {notice ? (
            <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-4 text-sm text-emerald-100">
              {notice}
            </div>
          ) : null}

          <CategoryForm
            key={editingCategory?.id || 'new-category'}
            category={editingCategory}
            onCancel={() => setEditingCategory(null)}
            onSubmitCategory={handleSubmitCategory}
          />
        </Surface>

        <Surface className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="text-sm text-slate-400">Category list</div>
              <div className="mt-1 text-xl font-semibold text-white">
                {categories.length} danh mục
              </div>
            </div>
            <Button variant="secondary" onClick={loadCategories} disabled={loading}>
              Làm mới
            </Button>
          </div>

          <CategoryList
            categories={categories}
            editingId={editingCategory?.id}
            loading={loading}
            onEdit={setEditingCategory}
            onDelete={handleDelete}
          />
        </Surface>
      </section>
    </div>
  );
}

function ForbiddenPage() {
  return (
    <Surface className="space-y-4">
      <Badge tone="amber">403</Badge>
      <h1 className="text-3xl font-semibold text-white">Không có quyền truy cập</h1>
      <p className="max-w-2xl text-sm leading-6 text-slate-300">
        Luồng quản trị chỉ dành cho tài khoản Admin. Hãy đăng nhập bằng
        tài khoản có quyền phù hợp để tiếp tục.
      </p>
      <LinkButton
        variant="primary"
        href="/login"
        onClick={(event) => {
          event.preventDefault();
          navigate('/login');
        }}
      >
        Đăng nhập
      </LinkButton>
    </Surface>
  );
}

function App() {
  const { session } = useApp();
  const pathname = usePathname();

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(34,_211,_238,_0.16),_transparent_32%),radial-gradient(circle_at_85%_5%,_rgba(251,_191,_36,_0.14),_transparent_28%),radial-gradient(circle_at_bottom_right,_rgba(15,_23,_42,_0.8),_transparent_20%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

      <main className="relative mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <AppHeader pathname={pathname} session={session} />

        {pathname === '/try-on' ? (
          session.user ? (
            <TryOnPage />
          ) : (
            (() => { navigate('/login'); return null; })()
          )
        ) : pathname === '/profile' ? (
          session.user ? (
            <ProfilePage />
          ) : (
            (() => { navigate('/login'); return null; })()
          )
        ) : pathname === '/admin/categories' ? (
          session.user ? (
            session.user.role === 'ADMIN' ? (
              <AdminCategoryPage />
            ) : (
              <ForbiddenPage />
            )
          ) : (
            (() => { navigate('/login'); return null; })()
          )
        ) : pathname === '/admin/products' ? (
          session.user ? (
            session.user.role === 'ADMIN' ? (
              <ProductPage />
            ) : (
              <ForbiddenPage />
            )
          ) : (
            (() => { navigate('/login'); return null; })()
          )
        ) : pathname === '/login' || pathname === '/register' ? (
          <AuthPage />
        ) : (
          <LandingPage />
        )}
      </main>
    </div>
  );
}

export default App;
