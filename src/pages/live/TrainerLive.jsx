// src/pages/TrainerLive.jsx
import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  LiveKitRoom,
  useLocalParticipant,
  useRemoteParticipants,
  useConnectionState,
  useTracks,
  useRoomContext,
} from "@livekit/components-react";

import "@livekit/components-styles";
import toast from "react-hot-toast";

import {
  ArrowLeft,
  Mic,
  MicOff,
  Video,
  VideoOff,
  Cast,
  PhoneOff,
  Users,
  MessageSquare,
  X,
  Send,
  UserX,
  ChevronDown,
} from "lucide-react";

import { Track, RoomEvent } from "livekit-client";
import { useAuthStore } from "../../stores/authStore";
import { useJoinRoom } from "../../hooks/mutations/useLive";

// -------------------------------------------------------
// Color Generator
// -------------------------------------------------------
const avatarColors = [
  "#FF5733", "#33B5FF", "#33FF57", "#9D33FF", "#FF33A8",
  "#FFBD33", "#33FFF5", "#FF8C33", "#3375FF", "#2ECC71",
];

const getParticipantInitial = (name) => {
  if (!name) return "U";
  return name.charAt(0).toUpperCase();
};

const getParticipantColor = (participant, isTrainer = false) => {
  if (isTrainer) return "#ed54a0";
  const id = participant?.identity || "0";
  const index = id.split("").reduce((sum, c) => sum + c.charCodeAt(0), 0);
  return avatarColors[index % avatarColors.length];
};

const getColorForSender = (sender, remotes) => {
  if (sender === "You") return "#ed54a0";
  const p = remotes.find(
    (rp) => rp.identity === sender || rp.name === sender
  );
  return getParticipantColor(p, false);
};

const TrainerLive = () => {
  const navigate = useNavigate();
  const { courseId } = useParams();

  const [token, setToken] = useState("");
  const [wsUrl, setWsUrl] = useState("");
  const [loading, setLoading] = useState(true);

  const { token: authToken, user: userData } = useAuthStore();
  const { mutate: joinRoom, isPending } = useJoinRoom();

  useEffect(() => {
    if (!authToken || userData?.role !== "Trainer") {
      toast.error("Unauthorized");
      navigate("/trainer/courses");
      return;
    }

    joinRoom(
      {
        roomName: `course-${courseId}`,
        username: userData.name,
        role: "Trainer",
      },
      {
        onSuccess: (data) => {
          setToken(data.token);
          setWsUrl(data.wsUrl);
          setLoading(false);
        },
        onError: () => {
          toast.error("Failed to start session");
          navigate("/trainer/courses");
        },
      }
    );
  }, []);

  if (loading || isPending)
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#05050a]">
        <div className="text-center space-y-4">
          <div
            className="w-12 h-12 animate-spin mx-auto rounded-full"
            style={{
              borderWidth: 4,
              borderStyle: "solid",
              borderColor: "rgba(56,189,248,0.95)",
              borderTopColor: "transparent",
              boxShadow: "0 6px 30px rgba(56,189,248,0.08)",
            }}
          />
          <p className="text-white">Starting session...</p>
        </div>
      </div>
    );

  if (!token || !wsUrl) return null;

  return (
    <LiveKitRoom
      token={token}
      serverUrl={wsUrl}
      connect={true}
      audio={true}
      video={false}
      className="h-screen bg-gradient-to-b from-[#04060a] via-[#071026] to-[#02030a]"
    >
      <TrainerRoom onDisconnect={() => navigate("/trainer/courses")} />
    </LiveKitRoom>
  );
};

const TrainerRoom = ({ onDisconnect }) => {
  const connectionState = useConnectionState();
  const { localParticipant } = useLocalParticipant();
  const remotes = useRemoteParticipants() ?? [];
  const room = useRoomContext();

  const [isAudioEnabled, setIsAudioEnabled] = useState(false);
  const [isVideoEnabled, setIsVideoEnabled] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState("");
  const [sessionTime, setSessionTime] = useState(0);
  const [showParticipants, setShowParticipants] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const [pipPosition, setPipPosition] = useState({ x: 20, y: 20 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const pipRef = useRef(null);


  const sessionStartTime = useRef(Date.now());

  const tracks = useTracks(
    [
      { source: Track.Source.Camera, withPlaceholder: true },
      { source: Track.Source.ScreenShare, withPlaceholder: false },
    ],
    { onlySubscribed: false }
  );

  const screenShareTrack = tracks.find(
    (t) =>
      t.source === Track.Source.ScreenShare &&
      t.participant === localParticipant
  );

  const participantCount = remotes.length + (localParticipant ? 1 : 0);

  useEffect(() => {
    const interval = setInterval(() => {
      setSessionTime(
        Math.floor((Date.now() - sessionStartTime.current) / 1000)
      );
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const formatTime = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, "0")}:${mins
      .toString()
      .padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  useEffect(() => {
    if (localParticipant) {
      localParticipant.setCameraEnabled(isVideoEnabled);
      localParticipant.setMicrophoneEnabled(isAudioEnabled);
    }
  }, [isVideoEnabled, isAudioEnabled, localParticipant]);

  const handleScreenShare = async () => {
    if (!localParticipant) return;

    try {
      if (isScreenSharing) {
        await localParticipant.setScreenShareEnabled(false);
        setIsScreenSharing(false);
        toast.success("Screen sharing stopped");
      } else {
        await localParticipant.setScreenShareEnabled(true, { audio: true });
        setIsScreenSharing(true);
        toast.success("Screen sharing started");
      }
    } catch (error) {
      console.error("Screen share error:", error);
      toast.error("Failed to share screen (Mobile support varies)");
      setIsScreenSharing(false);
    }
  };

  useEffect(() => {
    if (!room) return;

    const handleDataReceived = (payload, participant) => {
      const decoder = new TextDecoder();
      const message = decoder.decode(payload);

      try {
        const data = JSON.parse(message);
        if (data.type === "chat") {
          setMessages((prev) => [
            ...prev,
            {
              id: Date.now(),
              sender: participant?.name || participant?.identity || "Unknown",
              message: data.message,
              timestamp: new Date(),
            },
          ]);

          if (!showChat) {
            setUnreadCount((prev) => prev + 1);
          }
        }
      } catch (e) {
        console.error("Error parsing message:", e);
      }
    };

    room.on(RoomEvent.DataReceived, handleDataReceived);

    return () => {
      room.off(RoomEvent.DataReceived, handleDataReceived);
    };
  }, [room, showChat]);

  const broadcastPipPosition = (position) => {
    if (!room) return;
    const data = JSON.stringify({
      type: "pip_position",
      position: position,
    });
    const encoder = new TextEncoder();
    room.localParticipant.publishData(encoder.encode(data), { reliable: true });
  };

  const sendMessage = () => {
    if (!messageInput.trim() || !room) return;

    const data = JSON.stringify({
      type: "chat",
      message: messageInput,
    });

    const encoder = new TextEncoder();
    room.localParticipant.publishData(encoder.encode(data), { reliable: true });
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        sender: "You",
        message: messageInput,
        timestamp: new Date(),
      },
    ]);

    setMessageInput("");
  };

  const kickParticipant = (participant) => {
    if (!room) return;
    const data = JSON.stringify({
      type: "kick",
      targetIdentity: participant.identity,
    });
    const encoder = new TextEncoder();
    room.localParticipant.publishData(encoder.encode(data), { reliable: true });
    toast.success(`Removed ${participant.name || participant.identity}`);
  };
  // 🆕 ADD THESE 3 FUNCTIONS
  const handlePipMouseDown = (e) => {
    if (!pipRef.current) return;
    setIsDragging(true);
    const rect = pipRef.current.getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const handlePipTouchStart = (e) => {
    if (!pipRef.current) return;
    setIsDragging(true);
    const touch = e.touches[0];
    const rect = pipRef.current.getBoundingClientRect();
    setDragOffset({
      x: touch.clientX - rect.left,
      y: touch.clientY - rect.top,
    });
  };

  useEffect(() => {
    if (!isDragging) return;

    const handleMove = (clientX, clientY) => {
      const container = document.querySelector('.pip-container-bounds');
      if (!container || !pipRef.current) return;

      const containerRect = container.getBoundingClientRect();
      const pipRect = pipRef.current.getBoundingClientRect();

      let newX = clientX - containerRect.left - dragOffset.x;
      let newY = clientY - containerRect.top - dragOffset.y;

      newX = Math.max(0, Math.min(newX, containerRect.width - pipRect.width));
      newY = Math.max(0, Math.min(newY, containerRect.height - pipRect.height));

      const newPosition = { x: newX, y: newY };
      setPipPosition(newPosition);
      broadcastPipPosition(newPosition);
    };

    const handleMouseMove = (e) => handleMove(e.clientX, e.clientY);
    const handleTouchMove = (e) => {
      e.preventDefault();
      const touch = e.touches[0];
      handleMove(touch.clientX, touch.clientY);
    };

    const handleEnd = () => setIsDragging(false);

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleEnd);
    document.addEventListener('touchmove', handleTouchMove, { passive: false });
    document.addEventListener('touchend', handleEnd);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleEnd);
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', handleEnd);
    };
  }, [isDragging, dragOffset, room]);

  return (
    <div
      className="h-screen flex flex-col lg:flex-row overflow-hidden relative"
      style={{
        background:
          "linear-gradient(180deg,#030313 0%, #071331 50%, #03030a 100%)",
      }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          background:
            "radial-gradient(600px 200px at 10% 10%, rgba(51,181,255,0.08), transparent), radial-gradient(800px 260px at 90% 90%, rgba(157,51,255,0.06), transparent)",
          mixBlendMode: "screen",
        }}
      />

      <div className="flex-1 flex flex-col relative z-10 w-full overflow-hidden">
        {/* Header */}
        <div
          className={`flex items-center justify-between px-4 lg:px-6 py-3 border-b border-white/5 z-20 
            ${isScreenSharing ? 'bg-black/80' : 'bg-transparent lg:bg-gradient-to-r lg:from-[#04060a]/60 lg:to-[#0a0c14]/30'}
            absolute top-0 left-0 right-0 lg:relative backdrop-blur-sm lg:backdrop-blur-md`}
        >
          <div className="flex items-center space-x-3 lg:space-x-4">
            <button
              onClick={onDisconnect}
              className="lg:hidden p-2 text-white bg-red-500/20 rounded-full"
            >
              <ArrowLeft className="w-5 h-5 text-red-500" />
            </button>

            <button
              onClick={onDisconnect}
              className="hidden lg:flex items-center px-3 py-2 text-white hover:bg-[#ef4444] bg-red-500 rounded-lg transition-colors duration-200 shadow-[0_0_8px_rgba(255,55,95,0.6)]"
            >
              <ArrowLeft className="w-4 h-4 mr-2 text-[#bcdcff]" />
              <span className="text-sm">End Session</span>
            </button>

            <div>
              <h2 className="font-semibold text-white text-base lg:text-lg tracking-wide drop-shadow-md">
                Live Session
              </h2>
              <div className="flex items-center space-x-2">
                {connectionState === "connected" ? (
                  <span className="flex items-center space-x-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_rgba(9,234,73,0.6)]" />
                    <span className="text-[10px] lg:text-xs text-[#a6c7ff] uppercase tracking-wider">On Air</span>
                  </span>
                ) : (
                  <span className="text-xs text-[#8faeff]">Connecting...</span>
                )}
                <span className="lg:hidden text-[10px] text-gray-400 font-mono">
                  • {formatTime(sessionTime)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-2 lg:space-x-6 text-white">
            <div className="hidden lg:flex items-center space-x-2 text-sm">
              <span
                className="font-mono text-[#cfe9ff] px-3 py-1 rounded bg-[#0a1428]/35 border border-white/5 shadow-inner"
              >
                {formatTime(sessionTime)}
              </span>
            </div>

            <div className="flex items-center space-x-1 lg:space-x-2">
              <button
                onClick={() => setShowParticipants(!showParticipants)}
                className="flex items-center space-x-2 p-2.5 rounded-full lg:rounded-lg hover:bg-white/10 transition-colors border border-transparent lg:border-white/5"
              >
                <Users className="w-5 h-5 lg:w-5 lg:h-5 text-[#9fe3ff]" />
                <span className="text-sm text-[#bcdfff] hidden lg:block">
                  {participantCount}
                </span>
                <span className="lg:hidden text-[10px] font-bold bg-[#334155] px-1.5 rounded-md ml-1">{participantCount}</span>
              </button>

              <button
                onClick={() => {
                  setShowChat((prev) => {
                    if (!prev) setUnreadCount(0);
                    return !prev;
                  });
                }}
                className="relative p-2.5 rounded-full lg:rounded-lg hover:bg-white/10 transition-colors border border-transparent lg:border-white/5"
              >
                <MessageSquare className="w-5 h-5 lg:w-5 lg:h-5 text-[#9fe3ff]" />
                {unreadCount > 0 && !showChat && (
                  <span
                    className="absolute top-1 right-1 min-w-[16px] h-4 bg-[#ff3860] rounded-full text-[10px] flex items-center justify-center px-1 text-white font-bold shadow-[0_4px_10px_rgba(255,56,96,0.4)]"
                  >
                    {unreadCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Video Layout */}
        {/* Video Layout */}
        <div className="flex-1 relative overflow-hidden flex flex-col pip-container-bounds">
          <div className="flex-1 w-full h-full p-0 lg:p-4">
            <div className="h-full w-full relative lg:rounded-lg overflow-hidden bg-linear-to-b from-[#0a0c14]/40 to-[#070a12]/50 lg:border lg:border-white/5 lg:shadow-[0_8px_40px_rgba(2,6,23,0.6)]">

              {isScreenSharing && screenShareTrack ? (
                <>
                  <VideoRenderer
                    track={screenShareTrack}
                    isLocal={true}
                    className="w-full h-full object-contain bg-black"
                  />
                  <div className="absolute top-20 left-4 lg:bottom-4 lg:top-auto px-3 py-1.5 rounded-lg text-xs lg:text-sm backdrop-blur-md bg-black/60 text-[#dfeeff] border border-white/10 shadow-lg z-10">
                    <span className="font-medium">You are presenting</span>
                  </div>

                  {/* 🆕 PiP Camera Box - Only show when camera is ON */}
                  {isVideoEnabled && localParticipant && (
                    <div
                      ref={pipRef}
                      className="absolute z-20 rounded-lg overflow-hidden shadow-2xl cursor-move border-2 border-white/20"
                      style={{
                        left: `${pipPosition.x}px`,
                        top: `${pipPosition.y}px`,
                        width: '240px',
                        height: '180px',
                        touchAction: 'none',
                      }}

                      onMouseDown={handlePipMouseDown}
                      onTouchStart={handlePipTouchStart}
                    >
                      <video
                        ref={(el) => {
                          if (el && localParticipant) {
                            // Find ONLY the camera track
                            const cameraPublication = Array.from(localParticipant.videoTrackPublications.values()).find(
                              pub => pub.source === 'camera'
                            );

                            if (cameraPublication?.track) {
                              cameraPublication.track.attach(el);
                            }
                          }
                        }}
                        className="w-full h-full object-cover"
                        autoPlay
                        playsInline
                        muted
                        style={{
                          transform: "scaleX(-1)",
                        }}
                      />
                      <div className="absolute bottom-2 left-2 px-2 py-1 rounded text-xs backdrop-blur-md bg-black/60 text-white border border-white/10">
                        You
                      </div>
                      <div className="absolute top-2 right-2 w-6 h-6 flex items-center justify-center bg-black/40 rounded backdrop-blur-sm">
                        <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h16M4 16h16" />
                        </svg>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <TrainerVideoView
                  localParticipant={localParticipant}
                  isVideoEnabled={isVideoEnabled}
                  isMobile={true}
                />
              )}
            </div>
          </div>
        </div>

        {/* CONTROLS BAR */}
        <div
          className="fixed bottom-6 left-1/2 -translate-x-1/2 lg:translate-x-0 lg:static lg:bottom-auto lg:left-auto 
          z-30 w-[90%] max-w-[360px] lg:w-full lg:max-w-none px-0 lg:px-6 py-0 lg:py-4 
          border-t-0 lg:border-t lg:border-white/5"
        >
          <div className="bg-[#1a1d2d]/90 lg:bg-transparent backdrop-blur-xl lg:backdrop-blur-none rounded-2xl lg:rounded-none px-4 py-3 lg:p-0 shadow-[0_8px_32px_rgba(0,0,0,0.5)] lg:shadow-none border border-white/10 lg:border-none flex items-center justify-around lg:justify-center lg:gap-4">

            {/* MIC */}
            <button
              onClick={() => setIsAudioEnabled((s) => !s)}
              className="flex items-center justify-center transition-all duration-200 active:scale-95"
              style={{
                width: 48,
                height: 48,
                borderRadius: "50%",
                background: isAudioEnabled ? "#334155" : "#ef4444",
                boxShadow: isAudioEnabled
                  ? "0 4px 12px rgba(0,0,0,0.2)"
                  : "0 4px 15px rgba(255,56,96,0.3)",
              }}
            >
              {isAudioEnabled ? (
                <Mic className="w-5 h-5 text-white" />
              ) : (
                <MicOff className="w-5 h-5 text-white" />
              )}
            </button>

            {/* VIDEO */}
            <button
              onClick={() => setIsVideoEnabled((s) => !s)}
              className="flex items-center justify-center transition-all duration-200 active:scale-95"
              style={{
                width: 48,
                height: 48,
                borderRadius: "50%",
                background: isVideoEnabled ? "#334155" : "#ef4444",
                boxShadow: isVideoEnabled
                  ? "0 4px 12px rgba(0,0,0,0.2)"
                  : "0 4px 15px rgba(255,56,96,0.3)",
              }}
            >
              {isVideoEnabled ? (
                <Video className="w-5 h-5 text-white" />
              ) : (
                <VideoOff className="w-5 h-5 text-white" />
              )}
            </button>

            {/* SCREEN SHARE */}
            <button
              onClick={handleScreenShare}
              className="flex items-center justify-center transition-all duration-200 active:scale-95"
              style={{
                width: 48,
                height: 48,
                borderRadius: "50%",
                background: isScreenSharing ? "#2563eb" : "#334155",
                boxShadow: "0 4px 12px rgba(0,0,0,0.2)"
              }}
            >
              <Cast className="w-5 h-5 text-white" />
            </button>

            {/* END CALL (Mobile) */}
            <button
              onClick={onDisconnect}
              className="lg:hidden flex items-center justify-center transition-all duration-200 active:scale-95 bg-[#ef4444]"
              style={{
                width: 48,
                height: 48,
                borderRadius: "16px",
                boxShadow: "0 4px 15px rgba(239,68,68,0.4)"
              }}
            >
              <PhoneOff className="w-5 h-5 text-white" />
            </button>

            {/* DESKTOP END CALL */}
            <button
              onClick={onDisconnect}
              className="hidden lg:flex items-center justify-center transition-all duration-200 rounded-xl"
              style={{
                width: 56,
                height: 40,
                background: "#ef4444",
                border: "1px solid rgba(255,255,255,0.02)",
                boxShadow: "0 10px 30px rgba(255,59,90,0.16)",
              }}
            >
              <PhoneOff className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>
      </div>

      <div className="hidden lg:flex">
        {showParticipants &&
          <ParticipantsContent
            isMobile={false}
            setShowParticipants={setShowParticipants}
            localParticipant={localParticipant}
            remotes={remotes}
            kickParticipant={kickParticipant}
          />
        }
        {showChat &&
          <ChatContent
            isMobile={false}
            setShowChat={setShowChat}
            messages={messages}
            messageInput={messageInput}
            setMessageInput={setMessageInput}
            sendMessage={sendMessage}
            remotes={remotes}
          />
        }
      </div>

      <div
        className={`lg:hidden fixed inset-0 z-50 bg-[#05050a] transition-transform duration-300 ease-in-out ${showChat ? "translate-y-0" : "translate-y-full"
          }`}
      >
        <ChatContent
          isMobile={true}
          setShowChat={setShowChat}
          messages={messages}
          messageInput={messageInput}
          setMessageInput={setMessageInput}
          sendMessage={sendMessage}
          remotes={remotes}
        />
      </div>

      <div
        className={`lg:hidden fixed inset-0 z-50 bg-[#05050a] transition-transform duration-300 ease-in-out ${showParticipants ? "translate-y-0" : "translate-y-full"
          }`}
      >
        <ParticipantsContent
          isMobile={true}
          setShowParticipants={setShowParticipants}
          localParticipant={localParticipant}
          remotes={remotes}
          kickParticipant={kickParticipant}
        />
      </div>

    </div>
  );
};

// -------------------------------------------------------
// EXTRACTED SUB-COMPONENTS (FIXED FOCUS ISSUE)
// -------------------------------------------------------

const ChatContent = ({ isMobile, setShowChat, messages, messageInput, setMessageInput, sendMessage, remotes }) => {
  const chatContainerRef = useRef(null);
  const chatEndRef = useRef(null);

  // Auto-scroll
  useEffect(() => {
    const endEl = chatEndRef.current;
    if (!endEl) return;
    endEl.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  return (
    <div
      className={`${isMobile ? "h-full w-full" : "w-80 border-l border-white/5"
        } flex flex-col relative z-20 bg-gradient-to-b from-[#06080e]/95 to-[#04060a]/95 backdrop-blur-md`}
    >
      <div
        className="p-4 border-b flex items-center justify-between"
        style={{ borderColor: "rgba(255,255,255,0.02)" }}
      >
        <h3 className="text-white font-semibold text-lg">Chat</h3>
        <button
          onClick={() => setShowChat(false)}
          className="text-[#9fb9ff] hover:text-white p-2"
        >
          {isMobile ? (
            <ChevronDown className="w-6 h-6" />
          ) : (
            <X className="w-5 h-5" />
          )}
        </button>
      </div>

      <div
        className="flex-1 overflow-y-auto p-4 space-y-3"
        ref={chatContainerRef}
      >
        {messages.length === 0 ? (
          <div className="text-center text-[#9fb9ff] text-sm mt-8">
            No messages yet
          </div>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className="space-y-1 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="flex items-baseline space-x-2">
                <span
                  className="text-sm font-semibold"
                  style={{
                    color: getColorForSender(msg.sender, remotes),
                  }}
                >
                  {msg.sender}
                </span>

                <span className="text-xs text-[#8faeff]">
                  {msg.timestamp.toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>

              <p className="text-sm break-words leading-relaxed" style={{ color: "#dbeeff" }}>
                {msg.message}
              </p>
            </div>
          ))
        )}
        <div ref={chatEndRef}></div>
      </div>

      <div
        className="p-4 border-t mb-safe"
        style={{ borderColor: "rgba(255,255,255,0.02)" }}
      >
        <div className="flex space-x-2 items-center justify-center">
          <input
            type="text"
            value={messageInput}
            onChange={(e) => setMessageInput(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Type a message..."
            className="flex-1 px-4 py-3 rounded-xl focus:outline-none"
            style={{
              background: "rgba(255,255,255,0.05)",
              color: "#dbeeff",
              border: "1px solid rgba(255,255,255,0.05)",
            }}
          />
          <button
            onClick={sendMessage}
            disabled={!messageInput.trim()}
            className="p-3 rounded-xl transition-colors flex items-center justify-center mr-4"
            style={{
              background: "#2563eb",
              border: "1px solid rgba(255,255,255,0.02)",
              color: "white",
            }}
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

const ParticipantsContent = ({ isMobile, setShowParticipants, localParticipant, remotes, kickParticipant }) => (
  <div
    className={`${isMobile ? "h-full w-full" : "w-80 border-l border-white/5"
      } flex flex-col relative z-20 bg-gradient-to-b from-[#06080e]/95 to-[#04060a]/95 backdrop-blur-md`}
  >
    <div
      className="p-4 border-b flex items-center justify-between"
      style={{ borderColor: "rgba(255,255,255,0.02)" }}
    >
      <h3 className="text-white font-semibold text-lg">Participants</h3>
      <button
        onClick={() => setShowParticipants(false)}
        className="text-[#9fb9ff] hover:text-white p-2"
      >
        {isMobile ? (
          <ChevronDown className="w-6 h-6" />
        ) : (
          <X className="w-5 h-5" />
        )}
      </button>
    </div>

    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      <div className="flex items-center space-x-3 p-2 bg-white/5 rounded-xl border border-white/5">
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold"
          style={{
            background: "#ed54a0",
            boxShadow: "0 6px 18px rgba(255,56,96,0.18)",
          }}
        >
          {getParticipantInitial(localParticipant.name)}
        </div>
        <span className="text-[#e2edff] text-sm font-medium">
          {localParticipant.name} (You)
        </span>
      </div>

      <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mt-6 mb-2">Associates</h4>
      {remotes.map((p) => (
        <div
          key={p.sid}
          className="flex items-center justify-between p-3 rounded-xl"
          style={{
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.02)",
          }}
        >
          <div className="flex items-center space-x-3">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold"
              style={{
                background: getParticipantColor(p),
              }}
            >
              {getParticipantInitial(p.name || p.identity)}
            </div>
            <span className="text-[#e2edff] text-sm font-medium">
              {p.name || p.identity}
            </span>
          </div>

          <button
            onClick={() => kickParticipant(p)}
            className="p-2 rounded-lg bg-[#ff3b5a]/10 text-[#ff3b5a] hover:bg-[#ff3b5a] hover:text-white transition-colors"
          >
            <UserX className="w-4 h-4" />
          </button>
        </div>
      ))}

      {remotes.filter((p) => p.name).length === 0 && (
        <div className="text-center text-[#9fb9ff] text-sm py-8 opacity-50">
          No Associates joined yet
        </div>
      )}
    </div>
  </div>
);

// -------------------------------------------------------
// Trainer Video View
// -------------------------------------------------------
const TrainerVideoView = ({
  localParticipant,
  isVideoEnabled,
  small = false,
  isMobile = false,
}) => {
  return (
    <div
      className={`relative flex items-center justify-center w-full ${small ? "h-48" : "h-full"
        }`}
      style={{
        background:
          "radial-gradient(600px 200px at 20% 10%, rgba(51,181,255,0.02), transparent)",
        borderRadius: isMobile ? 0 : 8,
      }}
    >
      {isVideoEnabled && localParticipant ? (
        <video
          ref={(el) => {
            if (el && localParticipant) {
              localParticipant.videoTrackPublications.forEach((pub) => {
                if (pub.track) {
                  pub.track.attach(el);
                }
              });
            }
          }}
          className={`w-full h-full ${isMobile ? 'object-cover' : 'object-cover'}`}
          autoPlay
          playsInline
          muted
          style={{
            filter: "contrast(1.02) saturate(1.05)",
            transform: "scaleX(-1)",
          }}
        />
      ) : (
        <div
          className={`${small ? "w-16 h-16" : "w-24 h-24 lg:w-32 lg:h-32"
            } rounded-full flex items-center justify-center text-white font-bold transition-all duration-300`}
          style={{
            backgroundColor: getParticipantColor(localParticipant, true),
            boxShadow:
              "0 10px 40px rgba(255,51,51,0.25), inset 0 -6px 18px rgba(0,0,0,0.4)",
            fontSize: small ? 18 : 32,
          }}
        >
          {getParticipantInitial(
            localParticipant?.name || localParticipant?.identity
          )}
        </div>
      )}

      <div
        className="absolute bottom-24 lg:bottom-4 left-4 px-3 py-1.5 rounded-lg text-sm backdrop-blur-md"
        style={{
          background: "rgba(0,0,0,0.4)",
          color: "#f0f8ff",
          border: "1px solid rgba(255,255,255,0.05)",
        }}
      >
        {localParticipant?.name} {!small ? "(You)" : ""}
      </div>
    </div>
  );
};

// -------------------------------------------------------
// Video Renderer
// -------------------------------------------------------
const VideoRenderer = ({ track, className, isLocal = false }) => {
  const videoRef = useRef(null);

  useEffect(() => {
    const el = videoRef.current;
    if (el && track.publication?.track) {
      track.publication.track.attach(el);
    }
    return () => {
      if (track.publication?.track) {
        track.publication.track.detach();
      }
    };
  }, [track]);

  return (
    <div
      className={`relative flex items-center justify-center ${className}`}
      style={{
        background:
          "linear-gradient(180deg, rgba(8,10,18,0.6), rgba(2,4,8,0.5))",
        overflow: "hidden",
        borderRadius: 8,
      }}
    >
      <video
        ref={videoRef}
        className="w-full h-full object-cover"
        muted={isLocal || track.publication?.isMuted}
        autoPlay
        playsInline
        style={{ transform: "translateZ(0)" }}
      />

      <div
        className="absolute bottom-2 left-2 px-2 py-1 rounded text-xs backdrop-blur-sm"
        style={{
          background: "rgba(0,0,0,0.6)",
          color: "#e6f6ff",
          border: "1px solid rgba(255,255,255,0.02)",
        }}
      >
        {track.participant.name || track.participant.identity}
      </div>
    </div>
  );
};

export default TrainerLive;