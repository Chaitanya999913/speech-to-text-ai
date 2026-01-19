import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import styled from 'styled-components';
import { useAuth } from '../context/AuthContext';
import { FaKey, FaLock, FaCheckCircle, FaExclamationTriangle } from 'react-icons/fa';

const ResetPasswordContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  padding: 20px;
`;

const ResetPasswordCard = styled.div`
  background: white;
  border-radius: 20px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  width: 100%;
  max-width: 450px;
  overflow: hidden;
`;

const ResetPasswordHeader = styled.div`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 40px 30px;
  text-align: center;
`;

const ResetPasswordTitle = styled.h1`
  font-size: 28px;
  font-weight: 600;
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
`;

const ResetPasswordSubtitle = styled.p`
  opacity: 0.9;
  font-size: 14px;
`;

const ResetPasswordForm = styled.form`
  padding: 40px 30px;
`;

const FormGroup = styled.div`
  margin-bottom: 20px;
  position: relative;
`;

const InputIcon = styled.div`
  position: absolute;
  left: 15px;
  top: 50%;
  transform: translateY(-50%);
  color: #667eea;
`;

const Input = styled.input`
  width: 100%;
  padding: 15px 15px 15px 45px;
  border: 2px solid #e0e0e0;
  border-radius: 10px;
  font-size: 16px;
  transition: all 0.3s ease;

  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
`;

const Button = styled.button`
  width: 100%;
  padding: 15px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin-top: 10px;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 20px rgba(102, 126, 234, 0.3);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const ErrorMessage = styled.div`
  color: #ff4757;
  font-size: 14px;
  margin-top: 5px;
  display: flex;
  align-items: center;
  gap: 5px;
`;

const SuccessMessage = styled.div`
  background: #d4edda;
  border: 1px solid #c3e6cb;
  color: #155724;
  padding: 20px;
  border-radius: 10px;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 15px;
`;

const TokenError = styled.div`
  background: #f8d7da;
  border: 1px solid #f5c6cb;
  color: #721c24;
  padding: 20px;
  border-radius: 10px;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 15px;
`;

const PasswordRequirements = styled.div`
  background: #f8f9fa;
  border-radius: 8px;
  padding: 15px;
  margin-top: 10px;
  font-size: 13px;
  color: #666;
`;

const Requirement = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 5px;
  
  &.met {
    color: #4CAF50;
  }
`;

function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [tokenValid, setTokenValid] = useState(true);
  const { resetPassword } = useAuth();

  useEffect(() => {
    if (!token) {
      setTokenValid(false);
    }
  }, [token]);

  const validatePassword = (pass) => {
    const requirements = {
      length: pass.length >= 8,
      uppercase: /[A-Z]/.test(pass),
      lowercase: /[a-z]/.test(pass),
      number: /\d/.test(pass),
      special: /[!@#$%^&*]/.test(pass)
    };
    return requirements;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!password || !confirmPassword) {
      setError('Please fill in all fields');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    const passwordReqs = validatePassword(password);
    if (!Object.values(passwordReqs).every(req => req)) {
      setError('Password does not meet requirements');
      return;
    }

    setLoading(true);
    const result = await resetPassword(token, password);
    setLoading(false);

    if (result.success) {
      setSuccess(true);
      toast.success('Password reset successful!');
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } else {
      setError(result.error);
      toast.error(result.error);
    }
  };

  const passwordReqs = validatePassword(password);

  if (!tokenValid) {
    return (
      <ResetPasswordContainer>
        <ResetPasswordCard>
          <ResetPasswordHeader>
            <ResetPasswordTitle>
              <FaExclamationTriangle /> Invalid Link
            </ResetPasswordTitle>
          </ResetPasswordHeader>
          
          <ResetPasswordForm>
            <TokenError>
              <FaExclamationTriangle size={24} />
              <div>
                <strong>Invalid or expired reset link</strong>
                <p>Please request a new password reset link.</p>
              </div>
            </TokenError>
            
            <Button as={Link} to="/forgot-password">
              Request New Reset Link
            </Button>
          </ResetPasswordForm>
        </ResetPasswordCard>
      </ResetPasswordContainer>
    );
  }

  return (
    <ResetPasswordContainer>
      <ResetPasswordCard>
        <ResetPasswordHeader>
          <ResetPasswordTitle>
            <FaKey /> Reset Password
          </ResetPasswordTitle>
          <ResetPasswordSubtitle>
            Create a new password for your account
          </ResetPasswordSubtitle>
        </ResetPasswordHeader>
        
        <ResetPasswordForm onSubmit={handleSubmit}>
          {success ? (
            <>
              <SuccessMessage>
                <FaCheckCircle size={24} />
                <div>
                  <strong>Password Reset Successful!</strong>
                  <p>Your password has been updated. Redirecting to login...</p>
                </div>
              </SuccessMessage>
              
              <Button onClick={() => navigate('/login')}>
                Go to Login
              </Button>
            </>
          ) : (
            <>
              <FormGroup>
                <InputIcon>
                  <FaLock />
                </InputIcon>
                <Input
                  type="password"
                  placeholder="New Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                
                <PasswordRequirements>
                  <Requirement className={passwordReqs.length ? 'met' : ''}>
                    {passwordReqs.length ? '✓' : '○'} At least 8 characters
                  </Requirement>
                  <Requirement className={passwordReqs.uppercase ? 'met' : ''}>
                    {passwordReqs.uppercase ? '✓' : '○'} One uppercase letter
                  </Requirement>
                  <Requirement className={passwordReqs.lowercase ? 'met' : ''}>
                    {passwordReqs.lowercase ? '✓' : '○'} One lowercase letter
                  </Requirement>
                  <Requirement className={passwordReqs.number ? 'met' : ''}>
                    {passwordReqs.number ? '✓' : '○'} One number
                  </Requirement>
                  <Requirement className={passwordReqs.special ? 'met' : ''}>
                    {passwordReqs.special ? '✓' : '○'} One special character
                  </Requirement>
                </PasswordRequirements>
              </FormGroup>
              
              <FormGroup>
                <InputIcon>
                  <FaLock />
                </InputIcon>
                <Input
                  type="password"
                  placeholder="Confirm New Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </FormGroup>
              
              {error && (
                <ErrorMessage>
                  ⚠️ {error}
                </ErrorMessage>
              )}
              
              <Button type="submit" disabled={loading}>
                {loading ? 'Resetting Password...' : 'Reset Password'}
              </Button>
            </>
          )}
        </ResetPasswordForm>
      </ResetPasswordCard>
    </ResetPasswordContainer>
  );
}

export default ResetPassword;