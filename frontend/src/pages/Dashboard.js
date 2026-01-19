import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import styled from 'styled-components';
import { useAuth } from '../context/AuthContext';
import SpeechRecorder from '../components/SpeechRecorder';
import axios from 'axios';
import {
  FaMicrophone,
  FaStop,
  FaDownload,
  FaCopy,
  FaHistory,
  FaUser,
  FaSignOutAlt,
  FaLanguage,
  FaPlay,
  FaPause,
  FaTrash,
  FaHome
} from 'react-icons/fa';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const DashboardContainer = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
`;

const Navbar = styled.nav`
  background: white;
  border-radius: 15px;
  padding: 20px;
  margin-bottom: 30px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
`;

const Logo = styled.div`
  font-size: 24px;
  font-weight: 700;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  display: flex;
  align-items: center;
  gap: 10px;
`;

const NavLinks = styled.div`
  display: flex;
  align-items: center;
  gap: 20px;
`;

const NavButton = styled(Link)`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  text-decoration: none;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
  }
`;

const LogoutButton = styled.button`
  background: #ff4757;
  color: white;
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

  &:hover {
    background: #ff3742;
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(255, 71, 87, 0.4);
  }
`;

const MainContent = styled.div`
  display: grid;
  grid-template-columns: 1fr 350px;
  gap: 30px;
  max-width: 1400px;
  margin: 0 auto;

  @media (max-width: 1024px) {
    grid-template-columns: 1fr;
  }
`;

const RecordingSection = styled.div`
  background: white;
  border-radius: 20px;
  padding: 30px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
`;

const SectionTitle = styled.h2`
  font-size: 24px;
  font-weight: 600;
  margin-bottom: 30px;
  color: #333;
  display: flex;
  align-items: center;
  gap: 10px;
`;

const WelcomeMessage = styled.div`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 25px;
  border-radius: 15px;
  margin-bottom: 30px;
  box-shadow: 0 10px 20px rgba(102, 126, 234, 0.3);
`;

const WelcomeText = styled.h1`
  font-size: 28px;
  font-weight: 700;
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  gap: 10px;
`;

const WelcomeSubtitle = styled.p`
  opacity: 0.9;
  font-size: 16px;
  line-height: 1.5;
`;

const Sidebar = styled.div`
  display: flex;
  flex-direction: column;
  gap: 30px;

  @media (max-width: 1024px) {
    grid-row: 1;
  }
`;

const HistoryCard = styled.div`
  background: white;
  border-radius: 20px;
  padding: 25px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
`;

const HistoryHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
`;

const HistoryTitle = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: #333;
  display: flex;
  align-items: center;
  gap: 10px;
`;

const ClearHistoryButton = styled.button`
  background: #ff9800;
  color: white;
  border: none;
  padding: 8px 15px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 5px;
  transition: all 0.3s ease;

  &:hover {
    background: #f57c00;
    transform: translateY(-1px);
  }
`;

const HistoryList = styled.div`
  max-height: 400px;
  overflow-y: auto;
  padding-right: 10px;
`;

const HistoryItem = styled.div`
  padding: 15px;
  background: #f8f9fa;
  border-radius: 10px;
  margin-bottom: 10px;
  border-left: 4px solid #667eea;
  transition: all 0.3s ease;
  cursor: pointer;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.05);
  }
`;

const HistoryText = styled.p`
  font-size: 14px;
  line-height: 1.4;
  margin-bottom: 8px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const HistoryMeta = styled.div`
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #666;
`;

const ProfileCard = styled.div`
  background: white;
  border-radius: 20px;
  padding: 25px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
`;

const ProfileInfo = styled.div`
  text-align: center;
`;

const Avatar = styled.div`
  width: 80px;
  height: 80px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 50%;
  margin: 0 auto 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
  color: white;
  font-weight: 600;
`;

const ProfileName = styled.h3`
  font-size: 20px;
  font-weight: 600;
  margin-bottom: 5px;
  color: #333;
`;

const ProfileEmail = styled.p`
  color: #666;
  margin-bottom: 20px;
  font-size: 14px;
`;

const ProfileStats = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
  margin-top: 20px;
`;

const StatItem = styled.div`
  text-align: center;
  padding: 15px;
  background: #f8f9fa;
  border-radius: 10px;
`;

const StatValue = styled.div`
  font-size: 24px;
  font-weight: 700;
  color: #667eea;
  margin-bottom: 5px;
`;

const StatLabel = styled.div`
  font-size: 12px;
  color: #666;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const QuickActions = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
  margin-top: 20px;
`;

const ActionButton = styled.button`
  padding: 12px;
  background: #f8f9fa;
  border: 2px solid #e0e0e0;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  transition: all 0.3s ease;

  &:hover {
    background: #667eea;
    color: white;
    border-color: #667eea;
    transform: translateY(-2px);
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 40px 20px;
  color: #666;
`;

const EmptyIcon = styled.div`
  font-size: 48px;
  margin-bottom: 20px;
  opacity: 0.5;
`;

const EmptyText = styled.p`
  font-size: 16px;
  margin-bottom: 10px;
`;

const LoadingSpinner = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 200px;
  color: #667eea;
  font-size: 18px;
`;

function Dashboard() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalTranscriptions, setTotalTranscriptions] = useState(0);
  const [totalDuration, setTotalDuration] = useState(0);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/history`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      setHistory(response.data);
      
      // Calculate statistics
      const total = response.data.length;
      const duration = response.data.reduce((sum, item) => sum + (item.duration || 0), 0);
      
      setTotalTranscriptions(total);
      setTotalDuration(duration);
    } catch (error) {
      console.error('Failed to fetch history:', error);
      toast.error('Failed to load history');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const handleTranscriptionComplete = (text) => {
    // Refresh history when new transcription is added
    fetchHistory();
    
    // Show success message
    toast.success('Transcription saved to history!');
  };

  const clearHistory = async () => {
    if (window.confirm('Are you sure you want to clear all history?')) {
      try {
        // In a real app, you would call an API endpoint to clear history
        // For now, we'll just clear the local state
        setHistory([]);
        setTotalTranscriptions(0);
        setTotalDuration(0);
        
        toast.success('History cleared successfully');
      } catch (error) {
        toast.error('Failed to clear history');
      }
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDuration = (seconds) => {
    if (seconds < 60) {
      return `${seconds}s`;
    }
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds}s`;
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  };

  const viewHistoryItem = (item) => {
    // You could implement a modal or detail view here
    toast.info(`Viewing: ${item.text.substring(0, 50)}...`);
  };

  const getInitial = () => {
    return user?.name?.charAt(0).toUpperCase() || 'U';
  };

  return (
    <DashboardContainer>
      <Navbar>
        <Logo>
          <FaMicrophone /> SpeechText AI
        </Logo>
        
        <NavLinks>
          <NavButton to="/dashboard">
            <FaHome /> Dashboard
          </NavButton>
          <NavButton to="/profile">
            <FaUser /> Profile
          </NavButton>
          <LogoutButton onClick={handleLogout}>
            <FaSignOutAlt /> Logout
          </LogoutButton>
        </NavLinks>
      </Navbar>

      <MainContent>
        <div>
          <WelcomeMessage>
            <WelcomeText>
              <FaMicrophone /> Welcome back, {user?.name}!
            </WelcomeText>
            <WelcomeSubtitle>
              Convert your speech to text with high accuracy. Record, transcribe, and manage your audio files effortlessly.
            </WelcomeSubtitle>
          </WelcomeMessage>

          <RecordingSection>
            <SectionTitle>
              <FaMicrophone /> Speech Recorder
            </SectionTitle>
            <SpeechRecorder onTranscriptionComplete={handleTranscriptionComplete} />
          </RecordingSection>
        </div>

        <Sidebar>
          <ProfileCard>
            <ProfileInfo>
              <Avatar>
                {getInitial()}
              </Avatar>
              <ProfileName>{user?.name}</ProfileName>
              <ProfileEmail>{user?.email}</ProfileEmail>
              
              <ProfileStats>
                <StatItem>
                  <StatValue>{totalTranscriptions}</StatValue>
                  <StatLabel>Total</StatLabel>
                </StatItem>
                <StatItem>
                  <StatValue>{formatDuration(totalDuration)}</StatValue>
                  <StatLabel>Duration</StatLabel>
                </StatItem>
              </ProfileStats>

              <QuickActions>
                <ActionButton onClick={() => navigate('/profile')}>
                  <FaUser size={16} />
                  Profile
                </ActionButton>
                <ActionButton onClick={() => window.open('https://github.com', '_blank')}>
                  <FaDownload size={16} />
                  Export Data
                </ActionButton>
              </QuickActions>
            </ProfileInfo>
          </ProfileCard>

          <HistoryCard>
            <HistoryHeader>
              <HistoryTitle>
                <FaHistory /> Recent History
              </HistoryTitle>
              {history.length > 0 && (
                <ClearHistoryButton onClick={clearHistory}>
                  <FaTrash /> Clear
                </ClearHistoryButton>
              )}
            </HistoryHeader>

            <HistoryList>
              {loading ? (
                <LoadingSpinner>
                  Loading history...
                </LoadingSpinner>
              ) : history.length > 0 ? (
                history.slice(0, 10).map((item, index) => (
                  <HistoryItem key={index} onClick={() => viewHistoryItem(item)}>
                    <HistoryText>
                      {item.text.length > 80 ? `${item.text.substring(0, 80)}...` : item.text}
                    </HistoryText>
                    <HistoryMeta>
                      <span>{formatDate(item.date)}</span>
                      <span>{item.duration ? `${item.duration}s` : ''} • {item.language || 'en-US'}</span>
                    </HistoryMeta>
                  </HistoryItem>
                ))
              ) : (
                <EmptyState>
                  <EmptyIcon>
                    <FaHistory />
                  </EmptyIcon>
                  <EmptyText>No transcription history yet</EmptyText>
                  <p style={{ fontSize: '14px', opacity: 0.7 }}>
                    Start recording to see your history here
                  </p>
                </EmptyState>
              )}
            </HistoryList>
          </HistoryCard>
        </Sidebar>
      </MainContent>
    </DashboardContainer>
  );
}

export default Dashboard; // ⭐ This is the default export!