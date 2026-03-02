import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { FiMail, FiLock, FiEye, FiEyeOff } from 'react-icons/fi';
import { Button } from '@components/common/Button';
import { Input } from '@components/common/Input';
import { Card } from '@components/common/Card';
import { ROUTES } from '@config/routes.config';
import { appConfig } from '@config/app.config';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import { login } from '@store/slices/authSlice';
import styles from './Auth.module.css';

interface LoginForm {
  email: string;
  password: string;
}

// Demo credentials for mock mode
const demoCredentials = [
  { email: 'admin@vbilling.com', password: 'admin123', role: 'Admin' },
  { email: 'user@vbilling.com', password: 'user123', role: 'User' },
  { email: 'demo@vbilling.com', password: 'demo123', role: 'Manager' },
];

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector((state) => state.auth);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginForm>();

  const onSubmit = async (data: LoginForm) => {
    try {
      await dispatch(login(data)).unwrap();
      navigate(ROUTES.DASHBOARD);
    } catch (err) {
      // Error is handled by Redux
    }
  };

  // Quick fill demo credentials
  const fillDemoCredentials = (email: string, password: string) => {
    setValue('email', email);
    setValue('password', password);
  };

  return (
    <div className={styles.container}>
      <Card className={styles.card}>
        <div className={styles.header}>
          <div className={styles.logo}>V</div>
          <h1 className={styles.title}>Welcome back</h1>
          <p className={styles.subtitle}>Sign in to your account</p>
        </div>

        {/* Demo Mode Banner */}
        {appConfig.useMockData && (
          <div className={styles.demoBanner}>
            <p className={styles.demoTitle}>🔧 Demo Mode Active</p>
            <p className={styles.demoText}>No server required. Click a credential below to auto-fill:</p>
            <div className={styles.demoCredentials}>
              {demoCredentials.map((cred) => (
                <button
                  key={cred.email}
                  type="button"
                  className={styles.demoButton}
                  onClick={() => fillDemoCredentials(cred.email, cred.password)}
                >
                  <span className={styles.demoRole}>{cred.role}</span>
                  <span className={styles.demoEmail}>{cred.email}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {error && <div className={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
          <Input
            label="Email"
            type="email"
            placeholder="Enter your email"
            leftIcon={<FiMail />}
            error={errors.email?.message}
            {...register('email', {
              required: 'Email is required',
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: 'Invalid email address',
              },
            })}
          />

          <Input
            label="Password"
            type={showPassword ? 'text' : 'password'}
            placeholder="Enter your password"
            leftIcon={<FiLock />}
            rightIcon={
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className={styles.eyeButton}
              >
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            }
            error={errors.password?.message}
            {...register('password', {
              required: 'Password is required',
              minLength: {
                value: 6,
                message: 'Password must be at least 6 characters',
              },
            })}
          />

          <div className={styles.forgotPassword}>
            <Link to={ROUTES.FORGOT_PASSWORD}>Forgot password?</Link>
          </div>

          <Button type="submit" fullWidth isLoading={isLoading}>
            Sign In
          </Button>
        </form>

        <div className={styles.footer}>
          <p>
            Don't have an account?{' '}
            <Link to={ROUTES.REGISTER} className={styles.link}>
              Sign up
            </Link>
          </p>
        </div>
      </Card>
    </div>
  );
};

export default Login;
