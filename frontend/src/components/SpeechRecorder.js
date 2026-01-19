import React, { useState, useEffect, useRef } from 'react';
import { toast } from 'react-toastify';
import styled from 'styled-components';
import axios from 'axios';
import {
  FaMicrophone,
  FaStop,
  FaPause,
  FaPlay,
  FaRedo,
  FaDownload,
  FaCopy,
  FaLanguage,
  FaWaveSquare,
  FaVolumeUp,
  FaTrash
} from 'react-icons/fa';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const RecorderContainer = styled.div`
  background: white;
  border-radius: 20px;
  padding: 30px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
`;

const RecorderHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
`;

const Title = styled.h2`
  font-size: 24px;
  font-weight: 600;
  color: #333;
  display: flex;
  align-items: center;
  gap: 10px;
`;

const StatusIndicator = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
  font-weight: 500;

  &.recording {
    color: #ff4757;
  }

  &.paused {
    color: #ffa502;
  }

  &.stopped {
    color: #2ed573;
  }
`;

const StatusDot = styled.div`
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: ${props => {
    switch (props.status) {
      case 'recording': return '#ff4757';
      case 'paused': return '#ffa502';
      case 'stopped': return '#2ed573';
      default: return '#ddd';
    }
  }};
  animation: ${props => props.status === 'recording' ? 'pulse 1.5s infinite' : 'none'};

  @keyframes pulse {
    0% { opacity: 1; }
    50% { opacity: 0.5; }
    100% { opacity: 1; }
  }
`;

const ControlsSection = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  margin-bottom: 30px;
  align-items: center;
`;

const ControlButton = styled.button`
  padding: 12px 25px;
  border: none;
  border-radius: 12px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.3s ease;
  min-width: 140px;

  &.record {
    background: linear-gradient(135deg, #ff416c 0%, #ff4b2b 100%);
    color: white;
  }

  &.stop {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
  }

  &.pause {
    background: linear-gradient(135deg, #ffa502 0%, #ff7f00 100%);
    color: white;
  }

  &.resume {
    background: linear-gradient(135deg, #2ed573 0%, #1dd1a1 100%);
    color: white;
  }

  &.transcribe {
    background: linear-gradient(135deg, #3742fa 0%, #5352ed 100%);
    color: white;
  }

  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const LanguageSelector = styled.select`
  padding: 12px 20px;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  font-size: 14px;
  background: white;
  cursor: pointer;
  min-width: 180px;
  flex: 1;

  &:focus {
    outline: none;
    border-color: #667eea;
  }
`;

const TimerDisplay = styled.div`
  font-size: 36px;
  font-weight: 700;
  text-align: center;
  margin: 20px 0;
  font-family: 'Courier New', monospace;
  color: #333;
  background: #f8f9fa;
  padding: 20px;
  border-radius: 15px;
`;

const AudioVisualizer = styled.div`
  height: 100px;
  background: linear-gradient(135deg, #667eea15 0%, #764ba215 100%);
  border-radius: 15px;
  margin: 20px 0;
  position: relative;
  overflow: hidden;
`;

const AudioBar = styled.div`
  position: absolute;
  bottom: 0;
  width: 4px;
  background: linear-gradient(to top, #667eea, #764ba2);
  border-radius: 2px 2px 0 0;
  transition: height 0.1s ease;
`;

const AudioPlayer = styled.div`
  background: #f8f9fa;
  border-radius: 15px;
  padding: 20px;
  margin: 20px 0;
  display: ${props => props.show ? 'block' : 'none'};
`;

const AudioControls = styled.div`
  display: flex;
  gap: 10px;
  align-items: center;
  margin-top: 10px;
`;

const AudioButton = styled.button`
  padding: 8px 15px;
  border: none;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 5px;
  background: #667eea;
  color: white;

  &:hover {
    background: #5a67d8;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const OutputSection = styled.div`
  margin-top: 30px;
`;

const OutputHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
`;

const OutputTitle = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: #333;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const OutputActions = styled.div`
  display: flex;
  gap: 10px;
`;

const ActionButton = styled.button`
  padding: 8px 15px;
  border: none;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 5px;

  &.copy {
    background: #4CAF50;
    color: white;
  }

  &.download {
    background: #2196F3;
    color: white;
  }

  &.clear {
    background: #ff9800;
    color: white;
  }

  &:hover {
    opacity: 0.9;
  }
`;

const OutputText = styled.textarea`
  width: 100%;
  height: 200px;
  padding: 20px;
  border: 2px solid #e0e0e0;
  border-radius: 15px;
  font-size: 16px;
  line-height: 1.6;
  resize: vertical;
  background: white;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;

  &:focus {
    outline: none;
    border-color: #667eea;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  }
`;

const Statistics = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 15px;
  margin-top: 20px;
`;

const StatCard = styled.div`
  background: #f8f9fa;
  border-radius: 10px;
  padding: 15px;
  text-align: center;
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
  letter-spacing: 1px;
`;

function SpeechRecorder({ onTranscriptionComplete, showAudioPlayer = true }) {
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioUrl, setAudioUrl] = useState('');
  const [transcribedText, setTranscribedText] = useState('');
  const [language, setLanguage] = useState('en-US');
  const [audioChunks, setAudioChunks] = useState([]);
  const [audioContext, setAudioContext] = useState(null);
  const [analyser, setAnalyser] = useState(null);
  const [audioData, setAudioData] = useState(null);
  const [wordCount, setWordCount] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const mediaRecorderRef = useRef(null);
  const audioRef = useRef(null);
  const timerRef = useRef(null);
  const animationRef = useRef(null);
  const visualizerRef = useRef(null);

  const languages = [
    { value: 'en-US', label: 'English (US)' },
    { value: 'en-GB', label: 'English (UK)' },
    { value: 'es-ES', label: 'Spanish' },
    { value: 'fr-FR', label: 'French' },
    { value: 'de-DE', label: 'German' },
    { value: 'hi-IN', label: 'Hindi' },
    { value: 'ja-JP', label: 'Japanese' },
    { value: 'ko-KR', label: 'Korean' }
  ];

  useEffect(() => {
    if (transcribedText) {
      const words = transcribedText.trim().split(/\s+/).filter(word => word.length > 0);
      setWordCount(words.length);
      setCharCount(transcribedText.length);
    } else {
      setWordCount(0);
      setCharCount(0);
    }
  }, [transcribedText]);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      if (audioContext) {
        audioContext.close();
      }
    };
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });
      
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      
      const chunks = [];
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(chunks, { type: 'audio/webm' });
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);
        setAudioChunks(chunks);
        
        // Setup audio context for visualization
        setupAudioContext(stream);
      };

      mediaRecorder.start(100); // Collect data every 100ms
      setIsRecording(true);
      setIsPaused(false);
      setRecordingTime(0);
      
      // Start timer
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

      toast.success('Recording started!');

    } catch (error) {
      console.error('Error accessing microphone:', error);
      toast.error('Failed to access microphone. Please check permissions.');
    }
  };

  const setupAudioContext = (stream) => {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const context = new AudioContext();
    const source = context.createMediaStreamSource(stream);
    const analyser = context.createAnalyser();
    
    analyser.fftSize = 256;
    source.connect(analyser);
    
    setAudioContext(context);
    setAnalyser(analyser);
    
    visualizeAudio(analyser);
  };

  const visualizeAudio = (analyser) => {
    if (!visualizerRef.current) return;
    
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    
    const draw = () => {
      animationRef.current = requestAnimationFrame(draw);
      analyser.getByteFrequencyData(dataArray);
      
      const visualizer = visualizerRef.current;
      if (!visualizer) return;
      
      // Clear previous bars
      visualizer.innerHTML = '';
      
      // Create new bars
      const barWidth = Math.max(2, visualizer.offsetWidth / bufferLength);
      let x = 0;
      
      for (let i = 0; i < bufferLength; i++) {
        const barHeight = (dataArray[i] / 255) * 100;
        
        const bar = document.createElement('div');
        bar.style.cssText = `
          position: absolute;
          left: ${x}px;
          bottom: 0;
          width: ${barWidth}px;
          height: ${barHeight}px;
          background: linear-gradient(to top, #667eea, #764ba2);
          border-radius: 2px 2px 0 0;
        `;
        
        visualizer.appendChild(bar);
        x += barWidth;
      }
    };
    
    draw();
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      setIsRecording(false);
      setIsPaused(false);
      
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      
      if (audioContext) {
        audioContext.close();
      }
      
      toast.success('Recording stopped! Audio ready for transcription.');
    }
  };

  const pauseRecording = () => {
    if (mediaRecorderRef.current && isRecording && !isPaused) {
      mediaRecorderRef.current.pause();
      setIsPaused(true);
      
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      
      toast.info('Recording paused');
    }
  };

  const resumeRecording = () => {
    if (mediaRecorderRef.current && isRecording && isPaused) {
      mediaRecorderRef.current.resume();
      setIsPaused(false);
      
      // Resume timer
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
      
      toast.info('Recording resumed');
    }
  };

  const transcribeAudio = async () => {
    if (!audioChunks.length) {
      toast.error('No audio recorded yet');
      return;
    }

    try {
      const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
      const reader = new FileReader();
      
      reader.readAsDataURL(audioBlob);
      reader.onloadend = async () => {
        const base64Audio = reader.result.split(',')[1];
        
        const token = localStorage.getItem('token');
        
        try {
          const response = await axios.post(`${API_URL}/speech-to-text`, {
            audioData: base64Audio,
            language
          }, {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });
          
          const transcribed = response.data.text;
          setTranscribedText(transcribed);
          
          if (onTranscriptionComplete) {
            onTranscriptionComplete(transcribed);
          }
          
          toast.success('Transcription completed successfully!');
          
        } catch (error) {
          console.error('Transcription error:', error);
          
          // Fallback: Use browser's SpeechRecognition API if backend fails
          if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            const recognition = new SpeechRecognition();
            
            recognition.lang = language;
            recognition.continuous = true;
            recognition.interimResults = false;
            
            // Create audio element to play the recorded audio
            const audio = new Audio(audioUrl);
            
            recognition.onresult = (event) => {
              const transcript = Array.from(event.results)
                .map(result => result[0].transcript)
                .join('');
              
              setTranscribedText(transcript);
              
              if (onTranscriptionComplete) {
                onTranscriptionComplete(transcript);
              }
              
              toast.success('Transcription completed using browser API!');
            };
            
            recognition.onerror = (event) => {
              console.error('Speech recognition error:', event.error);
              toast.error('Transcription failed: ' + event.error);
            };
            
            // Play audio and start recognition
            audio.play();
            recognition.start();
            
            audio.onended = () => {
              recognition.stop();
            };
          } else {
            toast.error('Transcription failed. Please try again.');
          }
        }
      };
    } catch (error) {
      console.error('Transcription error:', error);
      toast.error('Failed to transcribe audio');
    }
  };

  const playRecording = () => {
    if (audioUrl) {
      if (audioRef.current) {
        audioRef.current.play();
        setIsPlaying(true);
        
        audioRef.current.onended = () => {
          setIsPlaying(false);
        };
      }
    }
  };

  const pausePlayback = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(transcribedText)
      .then(() => {
        toast.success('Text copied to clipboard!');
      })
      .catch(err => {
        console.error('Failed to copy:', err);
        toast.error('Failed to copy text');
      });
  };

  const downloadText = () => {
    const element = document.createElement('a');
    const file = new Blob([transcribedText], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `transcription_${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    toast.success('Text downloaded!');
  };

  const clearAll = () => {
    setTranscribedText('');
    setAudioUrl('');
    setAudioChunks([]);
    setRecordingTime(0);
    setWordCount(0);
    setCharCount(0);
    setIsPlaying(false);
    
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    
    toast.info('All cleared');
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getStatus = () => {
    if (isRecording) {
      return isPaused ? 'paused' : 'recording';
    }
    return 'stopped';
  };

  return (
    <RecorderContainer>
      <RecorderHeader>
        <Title>
          <FaMicrophone /> Speech Recorder
        </Title>
        <StatusIndicator className={getStatus()}>
          <StatusDot status={getStatus()} />
          {isRecording ? (isPaused ? 'Paused' : 'Recording...') : 'Ready to Record'}
        </StatusIndicator>
      </RecorderHeader>

      <ControlsSection>
        <LanguageSelector 
          value={language} 
          onChange={(e) => setLanguage(e.target.value)}
          disabled={isRecording}
        >
          {languages.map((lang) => (
            <option key={lang.value} value={lang.value}>
              {lang.label}
            </option>
          ))}
        </LanguageSelector>

        {!isRecording ? (
          <ControlButton 
            className="record" 
            onClick={startRecording}
          >
            <FaMicrophone /> Start Recording
          </ControlButton>
        ) : isPaused ? (
          <ControlButton 
            className="resume" 
            onClick={resumeRecording}
          >
            <FaPlay /> Resume
          </ControlButton>
        ) : (
          <ControlButton 
            className="pause" 
            onClick={pauseRecording}
          >
            <FaPause /> Pause
          </ControlButton>
        )}

        {isRecording && (
          <ControlButton 
            className="stop" 
            onClick={stopRecording}
          >
            <FaStop /> Stop Recording
          </ControlButton>
        )}

        {audioChunks.length > 0 && !isRecording && (
          <ControlButton 
            className="transcribe" 
            onClick={transcribeAudio}
          >
            <FaWaveSquare /> Transcribe Audio
          </ControlButton>
        )}
      </ControlsSection>

      <TimerDisplay>
        {formatTime(recordingTime)}
      </TimerDisplay>

      <AudioVisualizer ref={visualizerRef}>
        {/* Audio bars will be rendered here dynamically */}
      </AudioVisualizer>

      {showAudioPlayer && audioUrl && (
        <AudioPlayer show={!!audioUrl}>
          <OutputTitle>
            <FaVolumeUp /> Recorded Audio
          </OutputTitle>
          <audio 
            ref={audioRef} 
            src={audioUrl} 
            controls 
            style={{ width: '100%', marginTop: '10px' }}
          />
          <AudioControls>
            <AudioButton onClick={playRecording} disabled={isPlaying}>
              <FaPlay /> Play
            </AudioButton>
            <AudioButton onClick={pausePlayback} disabled={!isPlaying}>
              <FaPause /> Pause
            </AudioButton>
            <AudioButton onClick={() => audioRef.current.currentTime = 0}>
              <FaRedo /> Restart
            </AudioButton>
          </AudioControls>
        </AudioPlayer>
      )}

      <OutputSection>
        <OutputHeader>
          <OutputTitle>
            <FaWaveSquare /> Transcription Results
          </OutputTitle>
          {transcribedText && (
            <OutputActions>
              <ActionButton className="copy" onClick={copyToClipboard}>
                <FaCopy /> Copy
              </ActionButton>
              <ActionButton className="download" onClick={downloadText}>
                <FaDownload /> Download
              </ActionButton>
              <ActionButton className="clear" onClick={clearAll}>
                <FaTrash /> Clear
              </ActionButton>
            </OutputActions>
          )}
        </OutputHeader>

        <OutputText
          value={transcribedText}
          onChange={(e) => setTranscribedText(e.target.value)}
          placeholder="Transcribed text will appear here..."
          readOnly={!transcribedText}
        />

        {transcribedText && (
          <Statistics>
            <StatCard>
              <StatValue>{wordCount}</StatValue>
              <StatLabel>Words</StatLabel>
            </StatCard>
            <StatCard>
              <StatValue>{charCount}</StatValue>
              <StatLabel>Characters</StatLabel>
            </StatCard>
            <StatCard>
              <StatValue>{formatTime(recordingTime)}</StatValue>
              <StatLabel>Duration</StatLabel>
            </StatCard>
            <StatCard>
              <StatValue>
                {recordingTime > 0 ? Math.round((wordCount / recordingTime) * 60) : 0}
              </StatValue>
              <StatLabel>WPM</StatLabel>
            </StatCard>
          </Statistics>
        )}
      </OutputSection>
    </RecorderContainer>
  );
}

export default SpeechRecorder;