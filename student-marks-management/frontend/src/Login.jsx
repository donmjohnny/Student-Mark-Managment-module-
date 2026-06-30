import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const API_URL = 'http://localhost:5000';

const Login = () => {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [registerData, setRegisterData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    agreeTerms: false
  });
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRegConfirmPassword, setShowRegConfirmPassword] = useState(false);

  const [loginLoading, setLoginLoading] = useState(false);
  const [registerLoading, setRegisterLoading] = useState(false);

  const [toasts, setToasts] = useState([]);

  const addToast = (text, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, text, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3500);
  };

  const handleLoginChange = (e) => {
    const { name, value, type, checked } = e.target;
    setLoginData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleRegisterChange = (e) => {
    const { name, value, type, checked } = e.target;
    setRegisterData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginData)
      });

      const data = await response.json();

      if (!response.ok) {
        addToast(data.message || 'Login failed.', 'error');
      } else {
        localStorage.setItem('user', JSON.stringify(data.user));
        addToast(`Welcome back, ${data.user.fullName}!`, 'success');
        setTimeout(() => navigate('/home'), 1200);
      }
    } catch (err) {
      addToast('Cannot connect to server. Is it running on port 5000?', 'error');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setRegisterLoading(true);

    if (registerData.password !== registerData.confirmPassword) {
      addToast('Passwords do not match.', 'error');
      setRegisterLoading(false);
      return;
    }
    if (registerData.password.length < 6) {
      addToast('Password must be at least 6 characters.', 'error');
      setRegisterLoading(false);
      return;
    }
    if (!registerData.agreeTerms) {
      addToast('You must agree to the Terms & Conditions.', 'error');
      setRegisterLoading(false);
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(registerData)
      });

      const data = await response.json();

      if (!response.ok) {
        addToast(data.message || 'Registration failed.', 'error');
      } else {
        localStorage.setItem('user', JSON.stringify(data.user));
        addToast('Account created! Redirecting...', 'success');
        setTimeout(() => navigate('/home'), 1200);
      }
    } catch (err) {
      addToast('Cannot connect to server. Is it running on port 5000?', 'error');
    } finally {
      setRegisterLoading(false);
    }
  };

  const handleGoogleSignIn = () => {
    const demoUser = {
      id: 'google-demo-' + Date.now(),
      fullName: 'Google User',
      email: 'googleuser@demo.com'
    };
    localStorage.setItem('user', JSON.stringify(demoUser));
    addToast('Google Sign-In successful! (Demo Mode)', 'success');
    setTimeout(() => navigate('/home'), 1200);
  };

  const embeddedCss = `
    * { margin: 0; padding: 0; box-sizing: border-box; }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(8px); }
      to { opacity: 1; transform: translateY(0); }
    }
    @keyframes spinIn {
      from { opacity: 0; transform: scale(0) rotate(-90deg); }
      to { opacity: 1; transform: scale(1) rotate(0deg); }
    }
    @keyframes goldPulse {
      0%, 100% { box-shadow: 0 0 0 0 rgba(166,124,82,0.4); }
      50% { box-shadow: 0 0 0 8px rgba(166,124,82,0); }
    }
    @keyframes toastSlide {
      from { transform: translateX(100%); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }

    .toast-container {
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      gap: 10px;
      pointer-events: none;
    }
    .toast-item {
      min-width: 280px;
      max-width: 360px;
      padding: 14px 18px;
      border-radius: 8px;
      font-family: 'Georgia', 'Times New Roman', serif;
      font-size: 13px;
      font-weight: 500;
      box-shadow: 0 4px 20px rgba(61, 40, 23, 0.25);
      border: 1.5px solid;
      animation: toastSlide 0.4s cubic-bezier(0.34,1.56,0.64,1) forwards;
      pointer-events: auto;
      display: flex;
      align-items: center;
      gap: 10px;
      line-height: 1.4;
    }
    .toast-item.success {
      background: #faf6f0;
      color: #5a7d3a;
      border-color: #a67c52;
    }
    .toast-item.error {
      background: #faf6f0;
      color: #8b2e2e;
      border-color: #a67c52;
    }
    .toast-item.info {
      background: #faf6f0;
      color: #3d2817;
      border-color: #a67c52;
    }
    .toast-icon {
      width: 20px;
      height: 20px;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      font-size: 12px;
      font-weight: bold;
    }
    .toast-item.success .toast-icon { background: #d4e8c0; color: #5a7d3a; }
    .toast-item.error .toast-icon { background: #f0d4d4; color: #8b2e2e; }
    .toast-item.info .toast-icon { background: #e8dfd4; color: #a67c52; }

    .book-auth-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      font-family: 'Georgia', 'Times New Roman', serif;
      position: relative;
      overflow: hidden;
      background: #f5f0e6;
    }

    .leaf-deco {
      position: absolute;
      pointer-events: none;
      z-index: 0;
      opacity: 0.55;
    }
    .leaf-deco.tr {
      top: -20px; right: -40px;
      width: 420px; height: 320px;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300'%3E%3Cg fill='none' stroke='%23a67c52' stroke-width='1.2' opacity='0.6'%3E%3Cpath d='M380 20 Q300 40 260 80 T200 120'/%3E%3Cpath d='M360 50 Q290 65 250 100 T190 140'/%3E%3Cpath d='M340 80 Q280 95 240 125 T180 160'/%3E%3C/g%3E%3Cg fill='%23c4a574'%3E%3Cellipse cx='260' cy='75' rx='18' ry='6' transform='rotate(-25 260 75)' opacity='0.5'/%3E%3Cellipse cx='240' cy='95' rx='16' ry='5' transform='rotate(-15 240 95)' opacity='0.45'/%3E%3Cellipse cx='220' cy='115' rx='15' ry='5' transform='rotate(-10 220 115)' opacity='0.4'/%3E%3Cellipse cx='200' cy='135' rx='14' ry='4.5' transform='rotate(-5 200 135)' opacity='0.4'/%3E%3Cellipse cx='280' cy='55' rx='17' ry='5.5' transform='rotate(-35 280 55)' opacity='0.45'/%3E%3Cellipse cx='300' cy='40' rx='15' ry='5' transform='rotate(-45 300 40)' opacity='0.4'/%3E%3C/g%3E%3Cg fill='%238b6914' opacity='0.35'%3E%3Cellipse cx='250' cy='105' rx='12' ry='4' transform='rotate(-20 250 105)'/%3E%3Cellipse cx='230' cy='125' rx='11' ry='3.5' transform='rotate(-12 230 125)'/%3E%3Cellipse cx='210' cy='145' rx='10' ry='3.5' transform='rotate(-8 210 145)'/%3E%3Cellipse cx='270' cy='85' rx='12' ry='4' transform='rotate(-28 270 85)'/%3E%3C/g%3E%3Cg fill='%23d4af37' opacity='0.3'%3E%3Ccircle cx='245' cy='70' r='3'/%3E%3Ccircle cx='225' cy='90' r='2.5'/%3E%3Ccircle cx='205' cy='110' r='2.5'/%3E%3Ccircle cx='185' cy='130' r='2'/%3E%3Ccircle cx='265' cy='50' r='2.5'/%3E%3Ccircle cx='285' cy='35' r='2'/%3E%3C/g%3E%3C/svg%3E");
      background-repeat: no-repeat; background-size: contain;
    }
    .leaf-deco.bl {
      bottom: -30px; left: -50px;
      width: 400px; height: 300px;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300'%3E%3Cg fill='none' stroke='%23a67c52' stroke-width='1.2' opacity='0.6'%3E%3Cpath d='M20 280 Q100 260 140 220 T200 180'/%3E%3Cpath d='M40 250 Q110 235 150 200 T210 160'/%3E%3Cpath d='M60 220 Q120 205 160 175 T220 140'/%3E%3C/g%3E%3Cg fill='%23c4a574'%3E%3Cellipse cx='140' cy='225' rx='18' ry='6' transform='rotate(25 140 225)' opacity='0.5'/%3E%3Cellipse cx='160' cy='205' rx='16' ry='5' transform='rotate(15 160 205)' opacity='0.45'/%3E%3Cellipse cx='180' cy='185' rx='15' ry='5' transform='rotate(10 180 185)' opacity='0.4'/%3E%3Cellipse cx='200' cy='165' rx='14' ry='4.5' transform='rotate(5 200 165)' opacity='0.4'/%3E%3Cellipse cx='120' cy='245' rx='17' ry='5.5' transform='rotate(35 120 245)' opacity='0.45'/%3E%3Cellipse cx='100' cy='260' rx='15' ry='5' transform='rotate(45 100 260)' opacity='0.4'/%3E%3C/g%3E%3Cg fill='%238b6914' opacity='0.35'%3E%3Cellipse cx='150' cy='195' rx='12' ry='4' transform='rotate(20 150 195)'/%3E%3Cellipse cx='170' cy='175' rx='11' ry='3.5' transform='rotate(12 170 175)'/%3E%3Cellipse cx='190' cy='155' rx='10' ry='3.5' transform='rotate(8 190 155)'/%3E%3Cellipse cx='130' cy='215' rx='12' ry='4' transform='rotate(28 130 215)'/%3E%3C/g%3E%3Cg fill='%23d4af37' opacity='0.3'%3E%3Ccircle cx='155' cy='230' r='3'/%3E%3Ccircle cx='175' cy='210' r='2.5'/%3E%3Ccircle cx='195' cy='190' r='2.5'/%3E%3Ccircle cx='215' cy='170' r='2'/%3E%3Ccircle cx='135' cy='250' r='2.5'/%3E%3Ccircle cx='115' cy='265' r='2'/%3E%3C/g%3E%3C/svg%3E");
      background-repeat: no-repeat; background-size: contain;
    }
    .leaf-deco.tl {
      top: 40px; left: 20px;
      width: 180px; height: 140px; opacity: 0.35;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 150'%3E%3Cpath d='M10 10 Q60 30 80 70 T100 110' fill='none' stroke='%23a67c52' stroke-width='1' opacity='0.5'/%3E%3Cg fill='%23c4a574' opacity='0.4'%3E%3Cellipse cx='70' cy='55' rx='14' ry='5' transform='rotate(-30 70 55)'/%3E%3Cellipse cx='85' cy='80' rx='12' ry='4' transform='rotate(-20 85 80)'/%3E%3Cellipse cx='95' cy='100' rx='10' ry='3.5' transform='rotate(-10 95 100)'/%3E%3C/g%3E%3Cg fill='%23d4af37' opacity='0.25'%3E%3Ccircle cx='65' cy='50' r='2'/%3E%3Ccircle cx='80' cy='75' r='2'/%3E%3Ccircle cx='90' cy='95' r='1.5'/%3E%3C/g%3E%3C/svg%3E");
      background-repeat: no-repeat;
    }
    .leaf-deco.br {
      bottom: 50px; right: 30px;
      width: 160px; height: 120px; opacity: 0.35;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 150'%3E%3Cpath d='M190 140 Q140 120 120 80 T100 40' fill='none' stroke='%23a67c52' stroke-width='1' opacity='0.5'/%3E%3Cg fill='%23c4a574' opacity='0.4'%3E%3Cellipse cx='130' cy='95' rx='14' ry='5' transform='rotate(30 130 95)'/%3E%3Cellipse cx='115' cy='70' rx='12' ry='4' transform='rotate(20 115 70)'/%3E%3Cellipse cx='105' cy='50' rx='10' ry='3.5' transform='rotate(10 105 50)'/%3E%3C/g%3E%3Cg fill='%23d4af37' opacity='0.25'%3E%3Ccircle cx='135' cy='100' r='2'/%3E%3Ccircle cx='120' cy='75' r='2'/%3E%3Ccircle cx='110' cy='55' r='1.5'/%3E%3C/g%3E%3C/svg%3E");
      background-repeat: no-repeat;
    }
    .leaf-deco.center {
      top: 50%; left: 50%;
      transform: translate(-50%, -50%);
      width: 500px; height: 350px; opacity: 0.12;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 500 350'%3E%3Cpath d='M250 50 Q200 100 220 150 T250 200' fill='none' stroke='%23a67c52' stroke-width='0.8'/%3E%3Cpath d='M250 50 Q300 100 280 150 T250 200' fill='none' stroke='%23a67c52' stroke-width='0.8'/%3E%3Cg fill='%23c4a574' opacity='0.3'%3E%3Cellipse cx='230' cy='120' rx='10' ry='4' transform='rotate(-20 230 120)'/%3E%3Cellipse cx='270' cy='120' rx='10' ry='4' transform='rotate(20 270 120)'/%3E%3Cellipse cx='240' cy='160' rx='8' ry='3' transform='rotate(-10 240 160)'/%3E%3Cellipse cx='260' cy='160' rx='8' ry='3' transform='rotate(10 260 160)'/%3E%3C/g%3E%3Cg fill='%238b6914' opacity='0.2'%3E%3Ccircle cx='225' cy='110' r='3'/%3E%3Ccircle cx='235' cy='130' r='2.5'/%3E%3Ccircle cx='275' cy='110' r='3'/%3E%3Ccircle cx='265' cy='130' r='2.5'/%3E%3Ccircle cx='245' cy='150' r='2'/%3E%3Ccircle cx='255' cy='150' r='2'/%3E%3C/g%3E%3C/svg%3E");
      background-repeat: no-repeat;
    }

    .book {
      display: flex;
      width: 100%;
      max-width: 900px;
      min-height: 650px;
      background: #3d2817;
      border-radius: 12px;
      padding: 8px;
      position: relative;
      box-shadow: 0 20px 60px rgba(61, 40, 23, 0.4), 0 0 0 1px rgba(61, 40, 23, 0.3);
      z-index: 2;
    }
    .book::before {
      content: '';
      position: absolute;
      left: 50%;
      top: 8px; bottom: 8px;
      width: 2px;
      background: linear-gradient(to right, rgba(61,40,23,0.6) 0%, rgba(139,90,43,0.3) 50%, rgba(61,40,23,0.6) 100%);
      transform: translateX(-50%);
      z-index: 10;
      border-radius: 1px;
    }

    .page {
      flex: 1;
      background: #faf6f0;
      position: relative;
      padding: 28px 30px 32px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .left-page {
      border-radius: 8px 0 0 8px;
      border-right: 1px solid rgba(139, 90, 43, 0.15);
    }
    .right-page {
      border-radius: 0 8px 8px 0;
      border-left: 1px solid rgba(139, 90, 43, 0.15);
    }

    .page-flourish {
      position: absolute;
      width: 50px; height: 50px;
      pointer-events: none;
      opacity: 0.35;
    }
    .page-flourish.top-left {
      top: 8px; left: 8px;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 50 50'%3E%3Cpath d='M0 0 L20 0 Q10 0 10 10 L10 20 Q10 10 0 10 Z' fill='%23a67c52'/%3E%3Cpath d='M2 2 L15 2 Q8 2 8 8 L8 15 Q8 8 2 8 Z' fill='%23c4a574' opacity='0.5'/%3E%3C/svg%3E");
      background-repeat: no-repeat;
    }
    .page-flourish.top-right {
      top: 8px; right: 8px;
      transform: rotate(90deg);
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 50 50'%3E%3Cpath d='M0 0 L20 0 Q10 0 10 10 L10 20 Q10 10 0 10 Z' fill='%23a67c52'/%3E%3Cpath d='M2 2 L15 2 Q8 2 8 8 L8 15 Q8 8 2 8 Z' fill='%23c4a574' opacity='0.5'/%3E%3C/svg%3E");
      background-repeat: no-repeat;
    }
    .page-flourish.bottom-left {
      bottom: 8px; left: 8px;
      transform: rotate(-90deg);
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 50 50'%3E%3Cpath d='M0 0 L20 0 Q10 0 10 10 L10 20 Q10 10 0 10 Z' fill='%23a67c52'/%3E%3Cpath d='M2 2 L15 2 Q8 2 8 8 L8 15 Q8 8 2 8 Z' fill='%23c4a574' opacity='0.5'/%3E%3C/svg%3E");
      background-repeat: no-repeat;
    }
    .page-flourish.bottom-right {
      bottom: 8px; right: 8px;
      transform: rotate(180deg);
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 50 50'%3E%3Cpath d='M0 0 L20 0 Q10 0 10 10 L10 20 Q10 10 0 10 Z' fill='%23a67c52'/%3E%3Cpath d='M2 2 L15 2 Q8 2 8 8 L8 15 Q8 8 2 8 Z' fill='%23c4a574' opacity='0.5'/%3E%3C/svg%3E");
      background-repeat: no-repeat;
    }

    .page::after {
      content: '';
      position: absolute;
      top: 0; left: 0; right: 0; bottom: 0;
      pointer-events: none;
      border-radius: inherit;
    }
    .left-page::after {
      box-shadow: inset -8px 0 15px -8px rgba(61, 40, 23, 0.15);
    }
    .right-page::after {
      box-shadow: inset 8px 0 15px -8px rgba(61, 40, 23, 0.15);
    }

    .page-content {
      position: relative;
      z-index: 2;
      display: flex;
      flex-direction: column;
      align-items: center;
      height: 100%;
      justify-content: flex-start;
    }

    .logo-section {
      width: 100%;
      padding: 18px 16px 14px;
      border-bottom: 1px solid rgba(139, 90, 43, 0.12);
      margin-bottom: 20px;
      display: flex;
      justify-content: center;
    }
    .logo-wrapper {
      display: flex;
      align-items: center;
      gap: 12px;
      animation: fadeIn 0.6s ease 0.3s both;
      position: relative;
    }
    .logo-wrapper::before, .logo-wrapper::after {
      content: '✦';
      color: #a67c52;
      font-size: 14px;
      opacity: 0.7;
      animation: spinIn 0.7s cubic-bezier(0.34,1.56,0.64,1) 0.5s both;
    }
    .logo-icon-box {
      width: 44px; height: 44px;
      border-radius: 10px;
      background: linear-gradient(135deg, #a67c52 0%, #8b6914 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 22px;
      position: relative;
      animation: spinIn 0.7s cubic-bezier(0.34,1.56,0.64,1) 0.4s both;
      box-shadow: 0 4px 15px rgba(166, 124, 82, 0.3);
    }
    .logo-icon-box::before {
      content: '';
      position: absolute;
      inset: -4px;
      border-radius: 14px;
      border: 1.5px solid rgba(166, 124, 82, 0.4);
      animation: goldPulse 2s ease-in-out infinite;
    }
    .logo-icon-box::after {
      content: '';
      position: absolute;
      inset: -8px;
      border-radius: 18px;
      border: 1px solid rgba(166, 124, 82, 0.2);
    }
    .logo-text-area {
      display: flex;
      flex-direction: column;
    }
    .logo-title {
      color: #3d2817;
      font-weight: 700;
      font-size: 15px;
      line-height: 1.2;
      letter-spacing: 0.3px;
    }
    .logo-subtitle {
      color: #a67c52;
      font-size: 11px;
      font-weight: 500;
    }

    .page-title {
      font-size: 22px;
      font-weight: 600;
      color: #3d2817;
      margin-bottom: 4px;
      letter-spacing: 0.5px;
    }
    .page-subtitle {
      font-size: 12px;
      color: #a67c52;
      margin-bottom: 20px;
      position: relative;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .page-subtitle::before, .page-subtitle::after {
      content: '';
      flex: 1;
      height: 1px;
      background: linear-gradient(to right, transparent, #c4a574, transparent);
      max-width: 40px;
    }

    .auth-form {
      width: 100%;
      display: flex;
      flex-direction: column;
      gap: 14px;
      flex: 1;
    }
    .form-row {
      display: flex;
      gap: 12px;
      width: 100%;
    }
    .form-row .form-group { flex: 1; }
    .form-group {
      width: 100%;
      display: flex;
      flex-direction: column;
      gap: 5px;
    }
    .form-group label {
      font-size: 11px;
      color: #6b4423;
      font-weight: 500;
      text-transform: capitalize;
    }

    .input-wrapper {
      position: relative;
      display: flex;
      align-items: center;
    }
    .input-icon {
      position: absolute;
      left: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 2;
    }
    .input-icon svg {
      width: 14px; height: 14px;
      color: #a67c52;
    }
    .input-wrapper input, .input-wrapper select {
      width: 100%;
      padding: 10px 34px 10px 32px;
      border: 1px solid #e0d5c5;
      border-radius: 6px;
      background: #fff;
      font-size: 12px;
      color: #3d2817;
      font-family: inherit;
      outline: none;
      transition: border-color 0.2s, box-shadow 0.2s;
    }
    .input-wrapper input:focus, .input-wrapper select:focus {
      border-color: #a67c52;
      box-shadow: 0 0 0 3px rgba(166, 124, 82, 0.15);
    }
    .input-wrapper input::placeholder {
      color: #b8a99a;
    }

    .toggle-password {
      position: absolute;
      right: 8px;
      top: 50%;
      transform: translateY(-50%);
      background: none;
      border: none;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 4px;
      z-index: 3;
      width: 28px;
      height: 28px;
    }
    .toggle-password svg {
      width: 16px;
      height: 16px;
      color: #a67c52;
      display: block;
      pointer-events: none;
    }
    .toggle-password:hover svg {
      color: #6b4423;
    }

    .form-options {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      margin-top: 2px;
    }
    .checkbox-label {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 11px;
      color: #6b4423;
      cursor: pointer;
      user-select: none;
    }
    .checkbox-label input { display: none; }
    .checkmark {
      width: 14px; height: 14px;
      border: 1.5px solid #a67c52;
      border-radius: 3px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      transition: all 0.2s;
    }
    .checkbox-label input:checked + .checkmark {
      background: linear-gradient(to bottom, #a67c52, #8b6914);
      border-color: #a67c52;
    }
    .checkbox-label input:checked + .checkmark::after {
      content: '✓';
      color: #fff;
      font-size: 9px;
      font-weight: bold;
    }
    .terms-link {
      font-size: 11px;
      color: #a67c52;
      text-decoration: none;
      transition: color 0.2s;
    }
    .terms-link:hover {
      color: #6b4423;
      text-decoration: underline;
    }

    .submit-btn {
      width: 100%;
      padding: 12px;
      background: linear-gradient(to bottom, #a67c52, #8b6914);
      border: none;
      border-radius: 6px;
      color: #fff;
      font-size: 13px;
      font-weight: 600;
      font-family: inherit;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      position: relative;
      box-shadow: 0 2px 8px rgba(166, 124, 82, 0.3);
      transition: transform 0.2s, box-shadow 0.2s;
      letter-spacing: 0.5px;
    }
    .submit-btn:hover:not(:disabled) {
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(166, 124, 82, 0.4);
    }
    .submit-btn:disabled {
      opacity: 0.7;
      cursor: not-allowed;
    }
    .btn-arrow {
      display: flex;
      align-items: center;
    }
    .btn-arrow svg {
      width: 14px; height: 14px;
    }

    .divider {
      width: 100%;
      display: flex;
      align-items: center;
      gap: 12px;
      margin: 14px 0;
    }
    .divider::before, .divider::after {
      content: '';
      flex: 1;
      height: 1px;
      background: linear-gradient(to right, transparent, #d4c4b0, transparent);
    }
    .divider span {
      font-size: 11px;
      color: #a67c52;
      white-space: nowrap;
    }

    .social-buttons {
      display: flex;
      gap: 10px;
      width: 100%;
    }
    .social-btn {
      flex: 1;
      padding: 10px;
      background: #fff;
      border: 1px solid #e0d5c5;
      border-radius: 6px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      font-size: 12px;
      color: #3d2817;
      font-family: inherit;
      cursor: pointer;
      transition: border-color 0.2s, background 0.2s, box-shadow 0.2s;
      font-weight: 500;
    }
    .social-btn:hover {
      border-color: #a67c52;
      background: #fdfbf7;
      box-shadow: 0 2px 8px rgba(166, 124, 82, 0.15);
    }
    .social-btn svg {
      width: 16px; height: 16px;
    }

    .switch-text {
      margin-top: auto;
      padding-top: 16px;
      font-size: 11px;
      color: #8b7355;
      text-align: center;
    }
    .switch-link {
      background: none;
      border: none;
      color: #a67c52;
      font-size: 11px;
      font-family: inherit;
      cursor: pointer;
      text-decoration: none;
      font-weight: 600;
      padding: 0;
      transition: color 0.2s;
    }
    .switch-link:hover {
      color: #6b4423;
      text-decoration: underline;
    }

    .bookmark {
      position: absolute;
      bottom: -4px;
      left: 50%;
      transform: translateX(-50%);
      width: 28px; height: 36px;
      background: linear-gradient(to bottom, #a67c52, #8b6914);
      border-radius: 2px 2px 0 0;
      z-index: 20;
      box-shadow: 0 -2px 8px rgba(0,0,0,0.2);
    }
    .bookmark::after {
      content: '';
      position: absolute;
      bottom: -8px;
      left: 0;
      width: 0; height: 0;
      border-left: 14px solid transparent;
      border-right: 14px solid transparent;
      border-top: 10px solid #8b6914;
    }

    .gold-line {
      width: 40px; height: 2px;
      background: linear-gradient(to right, transparent, #a67c52, transparent);
      margin: 8px auto;
      border-radius: 1px;
    }

    @media (max-width: 768px) {
      .book {
        flex-direction: column;
        max-width: 400px;
      }
      .book::before { display: none; }
      .page { padding: 22px 20px 26px; }
      .left-page, .right-page {
        border-radius: 8px;
        border: none;
      }
      .left-page::after, .right-page::after { box-shadow: none; }
      .form-row { flex-direction: column; gap: 14px; }
      .bookmark { display: none; }
      .page.flipped { display: none; }
      .leaf-deco.tr, .leaf-deco.bl { width: 250px; height: 200px; }
      .leaf-deco.tl, .leaf-deco.br { width: 100px; height: 80px; }
      .toast-container {
        top: 10px;
        right: 10px;
        left: 10px;
        align-items: stretch;
      }
      .toast-item {
        max-width: 100%;
        min-width: unset;
      }
    }
    @media (min-width: 769px) {
      .page.flipped { display: flex; }
    }
  `;

  const EyeOpenIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );

  const EyeClosedIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );

  return (
    <>
      <style>{embeddedCss}</style>

      <div className="toast-container">
        {toasts.map(toast => (
          <div key={toast.id} className={`toast-item ${toast.type}`}>
            <span className="toast-icon">
              {toast.type === 'success' ? '✓' : toast.type === 'error' ? '✕' : 'ℹ'}
            </span>
            <span>{toast.text}</span>
          </div>
        ))}
      </div>

      <div className="book-auth-container">
        <div className="leaf-deco tr"></div>
        <div className="leaf-deco bl"></div>
        <div className="leaf-deco tl"></div>
        <div className="leaf-deco br"></div>
        <div className="leaf-deco center"></div>

        <div className="book">
          {/* Left Page - Login */}
          <div className={`page left-page ${!isLogin ? 'flipped' : ''}`}>
            <div className="page-flourish top-left"></div>
            <div className="page-flourish top-right"></div>
            <div className="page-flourish bottom-left"></div>
            <div className="page-flourish bottom-right"></div>

            <div className="page-content">
              <div className="logo-section">
                <div className="logo-wrapper">
                  <div className="logo-icon-box">🎓</div>
                  <div className="logo-text-area">
                    <div className="logo-title">Student Marks</div>
                    <div className="logo-subtitle">Management System</div>
                  </div>
                </div>
              </div>

              <div className="gold-line"></div>

              <h2 className="page-title">Welcome Back</h2>
              <p className="page-subtitle">Login to your account</p>

              <form onSubmit={handleLoginSubmit} className="auth-form">
                <div className="form-group">
                  <label>Email Address</label>
                  <div className="input-wrapper">
                    <span className="input-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="2" y="4" width="20" height="16" rx="2"/>
                        <path d="M22 4l-10 8L2 4"/>
                      </svg>
                    </span>
                    <input
                      type="email"
                      name="email"
                      placeholder="Enter your email address"
                      value={loginData.email}
                      onChange={handleLoginChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Password</label>
                  <div className="input-wrapper">
                    <span className="input-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                        <path d="M7 11V7a5 5 0 0110 0v4"/>
                      </svg>
                    </span>
                    <input
                      type={showLoginPassword ? 'text' : 'password'}
                      name="password"
                      placeholder="Enter your password"
                      value={loginData.password}
                      onChange={handleLoginChange}
                      required
                    />
                    <button
                      type="button"
                      className="toggle-password"
                      onClick={() => setShowLoginPassword(!showLoginPassword)}
                      tabIndex={-1}
                      aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                    >
                      {showLoginPassword ? <EyeOpenIcon /> : <EyeClosedIcon />}
                    </button>
                  </div>
                </div>

                <button type="submit" className="submit-btn" disabled={loginLoading}>
                  {loginLoading ? 'Logging in...' : 'Login'}
                  <span className="btn-arrow">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M5 12h14M12 5l7 7-7 7"/>
                    </svg>
                  </span>
                </button>

                <div className="divider">
                  <span>or continue with</span>
                </div>

                <div className="social-buttons">
                  <button className="social-btn google" type="button" onClick={handleGoogleSignIn}>
                    <svg viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                    Google
                  </button>
                </div>

                <p className="switch-text">
                  Don't have an account? <button className="switch-link" type="button" onClick={() => setIsLogin(false)}>Register here</button>
                </p>
              </form>
            </div>
          </div>

          {/* Right Page - Register */}
          <div className={`page right-page ${isLogin ? 'flipped' : ''}`}>
            <div className="page-flourish top-left"></div>
            <div className="page-flourish top-right"></div>
            <div className="page-flourish bottom-left"></div>
            <div className="page-flourish bottom-right"></div>

            <div className="page-content">
              <div className="logo-section">
                <div className="logo-wrapper">
                  <div className="logo-icon-box">🎓</div>
                  <div className="logo-text-area">
                    <div className="logo-title">Student Marks</div>
                    <div className="logo-subtitle">Management System</div>
                  </div>
                </div>
              </div>

              <div className="gold-line"></div>

              <h2 className="page-title">Create Account</h2>
              <p className="page-subtitle">Register as a new user</p>

              <form onSubmit={handleRegisterSubmit} className="auth-form">
                <div className="form-group">
                  <label>Full Name</label>
                  <div className="input-wrapper">
                    <span className="input-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
                        <circle cx="12" cy="7" r="4"/>
                      </svg>
                    </span>
                    <input
                      type="text"
                      name="fullName"
                      placeholder="Enter your full name"
                      value={registerData.fullName}
                      onChange={handleRegisterChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Email Address</label>
                  <div className="input-wrapper">
                    <span className="input-icon">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="2" y="4" width="20" height="16" rx="2"/>
                        <path d="M22 4l-10 8L2 4"/>
                      </svg>
                    </span>
                    <input
                      type="email"
                      name="email"
                      placeholder="Enter your email address"
                      value={registerData.email}
                      onChange={handleRegisterChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Password</label>
                    <div className="input-wrapper">
                      <span className="input-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                          <path d="M7 11V7a5 5 0 0110 0v4"/>
                        </svg>
                      </span>
                      <input
                        type={showRegPassword ? 'text' : 'password'}
                        name="password"
                        placeholder="Create a password"
                        value={registerData.password}
                        onChange={handleRegisterChange}
                        required
                      />
                      <button
                        type="button"
                        className="toggle-password"
                        onClick={() => setShowRegPassword(!showRegPassword)}
                        tabIndex={-1}
                        aria-label={showRegPassword ? 'Hide password' : 'Show password'}
                      >
                        {showRegPassword ? <EyeOpenIcon /> : <EyeClosedIcon />}
                      </button>
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Confirm Password</label>
                    <div className="input-wrapper">
                      <span className="input-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                          <path d="M7 11V7a5 5 0 0110 0v4"/>
                        </svg>
                      </span>
                      <input
                        type={showRegConfirmPassword ? 'text' : 'password'}
                        name="confirmPassword"
                        placeholder="Confirm your password"
                        value={registerData.confirmPassword}
                        onChange={handleRegisterChange}
                        required
                      />
                      <button
                        type="button"
                        className="toggle-password"
                        onClick={() => setShowRegConfirmPassword(!showRegConfirmPassword)}
                        tabIndex={-1}
                        aria-label={showRegConfirmPassword ? 'Hide password' : 'Show password'}
                      >
                        {showRegConfirmPassword ? <EyeOpenIcon /> : <EyeClosedIcon />}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="form-options">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      name="agreeTerms"
                      checked={registerData.agreeTerms}
                      onChange={handleRegisterChange}
                    />
                    <span className="checkmark"></span>
                    I agree to the <a href="#" className="terms-link">Terms & Conditions</a>
                  </label>
                </div>

                <button type="submit" className="submit-btn" disabled={registerLoading}>
                  {registerLoading ? 'Creating Account...' : 'Register'}
                  <span className="btn-arrow">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M5 12h14M12 5l7 7-7 7"/>
                    </svg>
                  </span>
                </button>

                <div className="divider">
                  <span>or continue with</span>
                </div>

                <div className="social-buttons">
                  <button className="social-btn google" type="button" onClick={handleGoogleSignIn}>
                    <svg viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                    Google
                  </button>
                </div>

                <p className="switch-text">
                  Already have an account? <button className="switch-link" type="button" onClick={() => setIsLogin(true)}>Login here</button>
                </p>
              </form>
            </div>
          </div>

          <div className="bookmark"></div>
        </div>
      </div>
    </>
  );
};

export default Login;