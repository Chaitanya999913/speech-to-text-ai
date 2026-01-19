import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import styled from 'styled-components';
import { useAuth } from '../context/AuthContext';
import { FaKey, FaEnvelope, FaArrowLeft, FaCheckCircle } from 'react-icons/fa';

const ForgotPasswordContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  padding: 20px;
`;

const ForgotPasswordCard = styled.div`
  background: white;
  border-radius: 20px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  width: 100%;
  max-width: 450px;
  overflow: hidden;
`;

const ForgotPasswordHeader = styled.div`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 40px 30px;
  text-align: center;
`;

const ForgotPasswordTitle = styled.h1`
  font-size: 28px;
  font-weight: 600;
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
`;

const ForgotPasswordSubtitle = styled.p`
  opacity: 0.9;
  font-size: 14px;
`;

const ForgotPasswordForm = styled.form`
  padding: 40px 30px;
`;

const BackButton = styled(Link)`
  display: flex;
  align-items: center;
  gap: 8px;
  color: #667eea;
  text-decoration: none;
  font-size: 14px;
  margin-bottom: 20px;
  transition: color 0.3s ease;

  &:hover {
    color: #764ba2;
  }
`;

const FormGroup = styled.div`
  margin-bottom: 25px;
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

const InfoMessage = styled.div`
  background: #f8f9fa;
  border: 1px solid #e0e0e0;
  color: #666;
  padding: 15px;
  border-radius: 10px;
  margin-bottom: 20px;
  font-size: 14px;
  line-height: 1.5;
`;

const ErrorMessage = styled.div`
  color: #ff4757;
  font-size: 14px;
  margin-top: 5px;
  display: flex;
  align-items: center;
  gap: 5px;
`;

function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const { forgotPassword } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!email) {
      setError('Please enter your email address');
      return;
    }

    setLoading(true);
    const result = await forgotPassword(email);
    setLoading(false);

    if (result.success) {
      setSuccess(true);
      toast.success('Password reset email sent! Check your inbox.');
    } else {
      setError(result.error);
      toast.error(result.error);
    }
  };

  return (
    <ForgotPasswordContainer>
      <ForgotPasswordCard>
        <ForgotPasswordHeader>
          <ForgotPasswordTitle>
            <FaKey /> Forgot Password
          </ForgotPasswordTitle>
          <ForgotPasswordSubtitle>
            Enter your email to reset your password
          </ForgotPasswordSubtitle>
        </ForgotPasswordHeader>
        
        <ForgotPasswordForm onSubmit={handleSubmit}>
          <BackButton to="/login">
            <FaArrowLeft /> Back to Login
          </BackButton>

          {success ? (
            <>
              <SuccessMessage>
                <FaCheckCircle size={24} />
                <div>
                  <strong>Email Sent!</strong>
                  <p>Check your email for password reset instructions.</p>
                  <p>If you don't see it, check your spam folder.</p>
                </div>
              </SuccessMessage>
              
              <Button as={Link} to="/login">
                Return to Login
              </Button>
            </>
          ) : (
            <>
              <InfoMessage>
                Enter the email address associated with your account, and we'll send you a link to reset your password.
              </InfoMessage>

              <FormGroup>
                <InputIcon>
                  <FaEnvelope />
                </InputIcon>
                <Input
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </FormGroup>
              
              {error && (
                <ErrorMessage>
                  ⚠️ {error}
                </ErrorMessage>
              )}
              
              <Button type="submit" disabled={loading}>
                {loading ? 'Sending Reset Link...' : 'Send Reset Link'}
              </Button>
            </>
          )}
        </ForgotPasswordForm>
      </ForgotPasswordCard>
    </ForgotPasswordContainer>
  );
}

export default ForgotPassword;