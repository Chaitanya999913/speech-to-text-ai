import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import styled from 'styled-components';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { FaUser, FaEnvelope, FaCalendarAlt, FaHistory, FaSignOutAlt, FaArrowLeft } from 'react-icons/fa';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const ProfileContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
`;

const BackButton = styled.button`
  background: white;
  color: #667eea;
  border: none;
  padding: 10px 20px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.3s ease;
  margin-bottom: 20px;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(255, 255, 255, 0.2);
  }
`;

const ProfileCard = styled.div`
  background: white;
  border-radius: 20px;
  padding: 40px;
  max-width: 800px;
  margin: 0 auto;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
`;

const ProfileHeader = styled.div`
  text-align: center;
  margin-bottom: 40px;
`;

const ProfileTitle = styled.h1`
  font-size: 32px;
  font-weight: 700;
  color: #333;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 15px;
  margin-bottom: 10px;
`;

const ProfileSubtitle = styled.p`
  color: #666;
  font-size: 16px;
`;

const ProfileContent = styled.div`
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 40px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const ProfileSidebar = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const AvatarSection = styled.div`
  text-align: center;
`;

const Avatar = styled.div`
  width: 150px;
  height: 150px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 50%;
  margin: 0 auto 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 48px;
  color: white;
  font-weight: 700;
`;

const UserInitial = styled.div`
  font-size: 48px;
`;

const StatsCard = styled.div`
  background: #f8f9fa;
  border-radius: 15px;
  padding: 20px;
  text-align: center;
`;

const StatsNumber = styled.div`
  font-size: 36px;
  font-weight: 700;
  color: #667eea;
  margin-bottom: 5px;
`;

const StatsLabel = styled.div`
  font-size: 14px;
  color: #666;
`;

const ProfileDetails = styled.div``;

const InfoSection = styled.div`
  background: #f8f9fa;
  border-radius: 15px;
  padding: 30px;
  margin-bottom: 30px;
`;

const SectionTitle = styled.h2`
  font-size: 20px;
  font-weight: 600;
  margin-bottom: 20px;
  color: #333;
  display: flex;
  align-items: center;
  gap: 10px;
`;

const InfoGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
`;

const InfoItem = styled.div`
  margin-bottom: 15px;
`;

const InfoLabel = styled.div`
  font-size: 14px;
  color: #666;
  margin-bottom: 5px;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const InfoValue = styled.div`
  font-size: 16px;
  font-weight: 500;
  color: #333;
  padding: 10px;
  background: white;
  border-radius: 8px;
  border: 1px solid #e0e0e0;
`;

const HistorySection = styled.div`
  background: #f8f9fa;
  border-radius: 15px;
  padding: 30px;
`;

const HistoryList = styled.div`
  max-height: 300px;
  overflow-y: auto;
`;

const HistoryItem = styled.div`
  padding: 15px;
  background: white;
  border-radius: 10px;
  margin-bottom: 10px;
  border-left: 4px solid #667eea;
`;

const HistoryText = styled.p`
  font-size: 14px;
  line-height: 1.4;
  margin-bottom: 8px;
`;

const HistoryMeta = styled.div`
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #666;
`;

const LogoutButton = styled.button`
  width: 100%;
  padding: 15px;
  background: linear-gradient(135deg, #ff416c 0%, #ff4b2b 100%);
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  transition: all 0.3s ease;
  margin-top: 30px;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 20px rgba(255, 65, 108, 0.3);
  }
`;

function Profile() {
  const { user, logout } = useAuth();
  const [profileData, setProfileData] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchProfileData();
    fetchHistory();
  }, []);

  const fetchProfileData = async () => {
    try {
      const response = await axios.get(`${API_URL}/profile`);
      setProfileData(response.data.user);
    } catch (error) {
      toast.error('Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const fetchHistory = async () => {
    try {
      const response = await axios.get(`${API_URL}/history`);
      setHistory(response.data);
    } catch (error) {
      console.error('Failed to fetch history');
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <ProfileContainer>
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
          color: 'white',
          fontSize: '20px'
        }}>
          Loading profile...
        </div>
      </ProfileContainer>
    );
  }

  return (
    <ProfileContainer>
      <BackButton onClick={() => navigate('/dashboard')}>
        <FaArrowLeft /> Back to Dashboard
      </BackButton>

      <ProfileCard>
        <ProfileHeader>
          <ProfileTitle>
            <FaUser /> My Profile
          </ProfileTitle>
          <ProfileSubtitle>Manage your account and view your activity</ProfileSubtitle>
        </ProfileHeader>

        <ProfileContent>
          <ProfileSidebar>
            <AvatarSection>
              <Avatar>
                <UserInitial>
                  {user?.name?.charAt(0).toUpperCase() || 'U'}
                </UserInitial>
              </Avatar>
              <h3>{user?.name}</h3>
              <p>{user?.email}</p>
            </AvatarSection>

            <StatsCard>
              <StatsNumber>{history.length}</StatsNumber>
              <StatsLabel>Total Transcriptions</StatsLabel>
            </StatsCard>
          </ProfileSidebar>

          <ProfileDetails>
            <InfoSection>
              <SectionTitle>
                <FaUser /> Account Information
              </SectionTitle>
              <InfoGrid>
                <InfoItem>
                  <InfoLabel>
                    <FaUser /> Full Name
                  </InfoLabel>
                  <InfoValue>{profileData?.name}</InfoValue>
                </InfoItem>

                <InfoItem>
                  <InfoLabel>
                    <FaEnvelope /> Email Address
                  </InfoLabel>
                  <InfoValue>{profileData?.email}</InfoValue>
                </InfoItem>

                <InfoItem>
                  <InfoLabel>
                    <FaCalendarAlt /> Member Since
                  </InfoLabel>
                  <InfoValue>{formatDate(profileData?.createdAt)}</InfoValue>
                </InfoItem>

                <InfoItem>
                  <InfoLabel>
                    <FaHistory /> Account ID
                  </InfoLabel>
                  <InfoValue>{profileData?.id?.substring(0, 8)}...</InfoValue>
                </InfoItem>
              </InfoGrid>
            </InfoSection>

            <HistorySection>
              <SectionTitle>
                <FaHistory /> Recent Activity
              </SectionTitle>
              <HistoryList>
                {history.length > 0 ? (
                  history.slice(0, 5).map((item, index) => (
                    <HistoryItem key={index}>
                      <HistoryText>{item.text.substring(0, 100)}...</HistoryText>
                      <HistoryMeta>
                        <span>{formatDate(item.date)}</span>
                        <span>{item.duration}s • {item.language}</span>
                      </HistoryMeta>
                    </HistoryItem>
                  ))
                ) : (
                  <p style={{ textAlign: 'center', color: '#666', padding: '20px' }}>
                    No transcription history yet
                  </p>
                )}
              </HistoryList>
            </HistorySection>

            <LogoutButton onClick={handleLogout}>
              <FaSignOutAlt /> Logout
            </LogoutButton>
          </ProfileDetails>
        </ProfileContent>
      </ProfileCard>
    </ProfileContainer>
  );
}

export default Profile;