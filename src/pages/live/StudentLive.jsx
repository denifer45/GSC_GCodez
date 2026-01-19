// src/pages/StudentLive.jsx

import { useState, useEffect, useRef } from "react";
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
  MicOff,
  VideoOff,
  Users,
  MessageSquare,
  X,
  Send,
  Maximize2,
  ChevronDown,
  Minimize2,
  Smartphone,
  Monitor,
} from "lucide-react";

import { Track, RoomEvent } from "livekit-client";
import { useAuthStore } from "../../stores/authStore";
import { useJoinRoom } from "../../hooks/mutations/useLive";

// ------------------------------------------------------
// SAME COLOR SYSTEM AS TRAINERLIVE
// ------------------------------------------------------
const avatarColors = [
  "#FF5733",
  "#33B5FF",
  "#33FF57",
  "#9D33FF",
  "#FF33A8",
  "#FFBD33",
  "#33FFF5",
  "#FF8C33",
  "#3375FF",
  "#2ECC71",
];

const getParticipantInitial = (name) => {
  if (!name) return "U";
  return name.charAt(0).toUpperCase();
};

const getParticipantColor = (participant, isTrainer = false) => {
  if (isTrainer) return "#ed54a0"; // 🔴 Trainer is ALWAYS red

  const id = participant?.identity || "0";
  const index = id.split("").reduce((sum, c) => sum + c.charCodeAt(0), 0);

  return avatarColors[index % avatarColors.length];
};

// ------------------------------------------------------
// MAIN COMPONENT
// ------------------------------------------------------
const StudentLive = () => {
  const navigate = useNavigate();
  const { courseId } = useParams();

  const [token, setToken] = useState("");
  const [wsUrl, setWsUrl] = useState("");
  const [loading, setLoading] = useState(true);

  const { token: authToken, user: userData } = useAuthStore();
  const { mutate: joinRoom, isPending } = useJoinRoom();

  useEffect(() => {
    if (!authToken || userData?.role !== "Student") {
      toast.error("Unauthorized");
      navigate("/student/browse");
      return;
    }

    joinRoom(
      {
        roomName: `course-${courseId}`,
        username: userData.name,
        role: "Student",
      },
      {
        onSuccess: (data) => {
          setToken(data.token);
          setWsUrl(data.wsUrl);
          setLoading(false);
        },
        onError: (error) => {
          toast.error(error?.message || "Failed to join live session");
          navigate("/student/browse");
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
          <p className="text-white">Joining live session...</p>
        </div>
      </div>
    );

  if (!token || !wsUrl) return null;

  return (
    <LiveKitRoom
      token={token}
      serverUrl={wsUrl}
      connect={true}
      audio={false} // student audio OFF default
      video={false} // student video OFF default
      className="h-screen bg-gradient-to-b from-[#04060a] via-[#071026] to-[#02030a]"
    >
      <StudentRoom
        onDisconnect={() => navigate("/student/My-Courses")}
        userName={userData.name}
      />
    </LiveKitRoom>
  );
};

// ------------------------------------------------------
// STUDENT ROOM - WITH PROPER MOBILE RESPONSIVENESS
// ------------------------------------------------------
const StudentRoom = ({ onDisconnect, userName }) => {
  const connectionState = useConnectionState();
  const { localParticipant } = useLocalParticipant();
  const remotes = useRemoteParticipants() ?? [];
  const room = useRoomContext();

  const [showChat, setShowChat] = useState(false);
  const [showParticipants, setShowParticipants] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [messages, setMessages] = useState([]);
  const [messageInput, setMessageInput] = useState("");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [trainer, setTrainer] = useState(null);
  const [sessionTime, setSessionTime] = useState(0);
  const [viewMode, setViewMode] = useState("trainer"); // "trainer" or "participants"
  const [trainerPipPosition, setTrainerPipPosition] = useState({ x: 20, y: 20 }); // 🆕 ADD THIS LINE


  const audioRef = useRef(null);
  const fullscreenRef = useRef(null);
  const sessionStartTime = useRef(Date.now());
  const chatContainerRef = useRef(null);
  const chatEndRef = useRef(null);
  const videoContainerRef = useRef(null);

  // TRACKS
  const tracks = useTracks(
    [
      { source: Track.Source.Camera, withPlaceholder: true },
      { source: Track.Source.ScreenShare, withPlaceholder: false },
      { source: Track.Source.Microphone, withPlaceholder: false },
    ],
    { onlySubscribed: false }
  );

  // Session timer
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

  // Find trainer
  useEffect(() => {
    if (trainer || remotes.length === 0) return;

    const findTrainer = () => {
      const trainerFromMetadata = remotes.find((participant) => {
        const name = participant.name || "";
        const identity = participant.identity || "";
        return (
          name.includes("(Trainer)") ||
          identity.includes("trainer") ||
          name.toLowerCase().includes("trainer") ||
          identity.toLowerCase().includes("trainer")
        );
      });
      return trainerFromMetadata || null;
    };

    const foundTrainer = findTrainer();
    if (foundTrainer) {
      setTrainer(foundTrainer);
    }
  }, [remotes, trainer]);

  // Listen for participant disconnections
  useEffect(() => {
    if (!room || !trainer) return;

    const handleParticipantDisconnected = (participant) => {
      if (participant.identity === trainer.identity) {
        toast.info("Trainer has left the session");
        setTrainer(null);
      }
    };

    room.on(RoomEvent.ParticipantDisconnected, handleParticipantDisconnected);
    return () => {
      room.off(
        RoomEvent.ParticipantDisconnected,
        handleParticipantDisconnected
      );
    };
  }, [room, trainer]);

  // Trainer tracks
  const trainerMicTrack = tracks.find(
    (t) =>
      t.source === Track.Source.Microphone && t.participant !== localParticipant
  );

  const trainerCamera = tracks.find(
    (t) =>
      t.source === Track.Source.Camera && t.participant !== localParticipant
  );
  const trainerScreen = tracks.find(
    (t) =>
      t.source === Track.Source.ScreenShare &&
      t.participant !== localParticipant
  );

  const studentCameraTrack = tracks.find(
    (t) =>
      t.source === Track.Source.Camera && t.participant === localParticipant
  );

  const participantCount = remotes.length + 1;

  // Attach trainer audio
  useEffect(() => {
    if (!audioRef.current || !trainerMicTrack?.publication?.track) return;

    const audioTrack = trainerMicTrack.publication.track;
    audioTrack.attach(audioRef.current);

    return () => audioTrack.detach();
  }, [trainerMicTrack]);

  // FULLSCREEN
  const toggleFullscreen = async () => {
    if (!fullscreenRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await fullscreenRef.current.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      toast.error("Fullscreen not supported");
    }
  };

  // FULLSCREEN LISTENER
  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", handler);
    return () => document.removeEventListener("fullscreenchange", handler);
  }, []);

  // CHAT MESSAGE RECEIVING
  useEffect(() => {
    if (!room) return;

    const handler = (payload, participant) => {
      const msg = new TextDecoder().decode(payload);

      try {
        const data = JSON.parse(msg);
        if (data.type === "chat") {
          setMessages((prev) => [
            ...prev,
            {
              id: Date.now(),
              sender: participant?.name || participant?.identity,
              message: data.message,
              timestamp: new Date(),
            },
          ]);

          // add unread count only when chat closed
          if (!showChat) {
            setUnreadCount((prev) => prev + 1);
          }
        }

        // 🆕 ADD THESE 3 LINES
        if (data.type === "pip_position" && data.position) {
          setTrainerPipPosition(data.position);
        }

        // kicked
        if (
          data.type === "kick" &&
          data.targetIdentity === localParticipant?.identity
        ) {
          toast.error("You were removed");
          setTimeout(() => onDisconnect(), 800);
        }
      } catch {
        console.error("Error parsing message:", msg);
      }
    };

    room.on(RoomEvent.DataReceived, handler);
    return () => room.off(RoomEvent.DataReceived, handler);
  }, [room, showChat]);

  // AUTO SCROLL + BOUNCE
  useEffect(() => {
    const container = chatContainerRef.current;
    const end = chatEndRef.current;
    if (!container || !end) return;

    end.scrollIntoView({ behavior: "smooth" });

    const up = setTimeout(() => {
      container.scrollBy({ top: -34, behavior: "smooth" });
    }, 260);

    const down = setTimeout(() => {
      container.scrollBy({ top: 34, behavior: "smooth" });
    }, 520);

    return () => {
      clearTimeout(up);
      clearTimeout(down);
    };
  }, [messages, showChat]);

  // SEND MESSAGE
  const sendMessage = () => {
    if (!messageInput.trim()) return;

    const payload = JSON.stringify({
      type: "chat",
      message: messageInput,
    });

    room.localParticipant.publishData(new TextEncoder().encode(payload), {
      reliable: true,
    });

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

  // COLOR FOR CHAT MESSAGE NAME
  const getColorForSender = (sender) => {
    if (sender === "You") return getParticipantColor(localParticipant, false);
    if (sender === trainer?.identity || sender === trainer?.name)
      return "#ed54a0"; // TRAINER RED

    const p = remotes.find((r) => r.identity === sender || r.name === sender);

    return getParticipantColor(p, false);
  };

  // Check if participant is trainer
  const isTrainer = (participant) => {
    if (!participant) return false;
    return trainer && participant.identity === trainer.identity;
  };

  // Get display name for participant
  const getDisplayName = (participant) => {
    if (!participant) return "";
    const name = participant.name || participant.identity;
    if (isTrainer(participant)) {
      return name.replace("(Trainer)", "").trim() + " (Trainer)";
    }
    return name;
  };

  // Determine what to show in main view
  const getMainViewContent = () => {
    if (trainerScreen) {
      return {
        type: "trainerScreen",
        track: trainerScreen,
        name: getDisplayName(trainerScreen.participant),
      };
    }
    if (trainerCamera) {
      return {
        type: "trainerCamera",
        track: trainerCamera,
        name: getDisplayName(trainerCamera.participant),
      };
    }
    if (studentCameraTrack) {
      return {
        type: "studentCamera",
        track: studentCameraTrack,
        name: "You",
      };
    }
    return {
      type: "waiting",
      name: null,
    };
  };

  const mainViewContent = getMainViewContent();

  // MOBILE VIEW TOGGLE BUTTONS (For screen sharing)
  const MobileViewToggle = () => {
    if (!trainerScreen) return null;

    return (
      <div className="lg:hidden absolute bottom-20 left-1/2 transform -translate-x-1/2 z-30">

      </div>
    );
  };

  // PARTICIPANTS COMPONENT
  const ParticipantsContent = ({ isMobile }) => (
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
          className="text-[#9fb9ff] hover:text-white p-2 transition-colors"
        >
          {isMobile ? (
            <ChevronDown className="w-6 h-6" />
          ) : (
            <X className="w-5 h-5" />
          )}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* TRAINER */}
        {trainer && (
          <div className="flex items-center space-x-3 p-3 rounded-lg bg-white/5 border border-white/5">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold"
              style={{
                background: "#ed54a0",
                boxShadow: "0 6px 18px rgba(255,51,51,0.18)",
              }}
            >
              {getParticipantInitial(trainer.name)}
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-[#e2edff] text-sm font-medium block truncate">
                {getDisplayName(trainer)}
              </span>
              <span className="text-xs text-pink-400">Trainer</span>
            </div>
          </div>
        )}

        {/* CURRENT STUDENT (YOU) */}
        <div className="flex items-center space-x-3 p-2 rounded-lg bg-white/5 border border-white/5">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold"
            style={{
              background: getParticipantColor(localParticipant, false),
            }}
          >
            {getParticipantInitial(localParticipant?.name)}
          </div>
          <div className="flex-1 min-w-0">
            <span className="text-[#e2edff] text-sm font-medium block truncate">
              {localParticipant?.name}
            </span>
            <span className="text-xs text-blue-400">You</span>
          </div>
        </div>

        {/* OTHER STUDENTS */}
        <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mt-6 mb-2">
          Associates
        </h4>
        {remotes
          .filter((participant) => !isTrainer(participant))
          .map((p) => (
            <div
              key={p.sid}
              className="flex items-center space-x-3 p-2 rounded-lg bg-white/5 border border-white/5"
            >
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold"
                style={{
                  background: getParticipantColor(p, false),
                }}
              >
                {getParticipantInitial(p.name || p.identity)}
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[#e2edff] text-sm font-medium block truncate">
                  {p.name || p.identity}
                </span>
              </div>
            </div>
          ))}

        {remotes.filter((p) => !isTrainer(p)).length === 0 && (
          <div className="text-center text-[#9fb9ff] text-sm py-8 opacity-50">
            No other Associates
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div
      className="h-screen flex flex-col lg:flex-row overflow-hidden relative"
      style={{
        background:
          "linear-gradient(180deg,#030313 0%, #071331 50%, #03030a 100%)",
      }}
    >
      {/* GRADIENT OVERLAY */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none opacity-20"
        style={{
          background:
            "radial-gradient(600px 200px at 10% 10%, rgba(51,181,255,.08), transparent), radial-gradient(800px 260px at 90% 90%, rgba(157,51,255,.06), transparent)",
        }}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col relative z-10 w-full overflow-hidden">
        {/* HEADER - Mobile/Desktop Adaptive */}
        <div
          className={`flex items-center justify-between px-4 lg:px-6 py-3 border-b border-white/5 z-30 
            ${mainViewContent.type === "trainerScreen"
              ? "bg-black/80"
              : "bg-transparent lg:bg-gradient-to-r lg:from-[#04060a]/60 lg:to-[#0a0c14]/30"
            }
            fixed top-0 left-0 right-0 lg:relative backdrop-blur-sm lg:backdrop-blur-md`}
          style={{
            borderColor: "rgba(255,255,255,.04)",
          }}
        >
          <div className="flex items-center space-x-3 lg:space-x-4">
            {/* Mobile: Back Arrow */}
            <button
              onClick={onDisconnect}
              className="lg:hidden p-2 text-white bg-red-500/20 rounded-full hover:bg-red-500/30 transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-red-500" />
            </button>

            {/* Desktop: Full button */}
            <button
              onClick={onDisconnect}
              className="hidden lg:flex items-center px-3 py-2 text-white rounded-lg bg-[#FF5733]"
            >
              <ArrowLeft className="w-4 h-4 mr-2 text-[#bcdcff]" />
              Leave
            </button>

            <div className="text-white">
              <h2 className="text-base lg:text-lg font-semibold">Live Class</h2>
              <p className="text-sm text-[#9fb9ff] flex items-center space-x-2">
                {connectionState === "connected" ? (
                  <>
                    <span
                      className="w-2 h-2 rounded-full animate-pulse"
                      style={{
                        background: "linear-gradient(90deg,#36f577,#0cff23)",
                        boxShadow: "0 0 8px rgba(0,255,0,.4)",
                      }}
                    />
                    <span>Connected</span>
                  </>
                ) : (
                  "Connecting..."
                )}
                {/* Mobile Timer */}
                <span className="lg:hidden text-[10px] text-gray-400 font-mono">
                  • {formatTime(sessionTime)}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2 lg:space-x-6 text-white">
            {/* Desktop Timer */}
            <div className="hidden lg:flex items-center space-x-2 text-sm">
              <span className="font-mono text-[#cfe9ff] px-3 py-1 rounded bg-[#0a1428]/35 border border-white/5 shadow-inner">
                {formatTime(sessionTime)}
              </span>
            </div>

            <div className="flex items-center space-x-1 lg:space-x-2">
              <button
                onClick={() => setShowParticipants(!showParticipants)}
                className="flex items-center space-x-2 p-2.5 rounded-full lg:rounded-lg hover:bg-white/10 transition-colors border border-transparent lg:border-white/5"
              >
                <Users className="w-5 h-5 lg:w-5 lg:h-5 text-[#9fe3ff]" />
                <span className="text-sm text-[#cfe9ff] hidden lg:block">
                  {participantCount}
                </span>
                {/* Mobile Count Badge */}
                <span className="lg:hidden text-[10px] font-bold bg-[#334155] px-1.5 rounded-md ml-1">
                  {participantCount}
                </span>
              </button>

              {/* CHAT BUTTON WITH NOTIFICATION */}
              <button
                onClick={() =>
                  setShowChat((prev) => {
                    const val = !prev;
                    if (val === true) setUnreadCount(0);
                    return val;
                  })
                }
                className="relative p-2.5 rounded-full lg:rounded-lg hover:bg-white/10 transition-colors border border-transparent lg:border-white/5"
              >
                <MessageSquare className="w-5 h-5 lg:w-5 lg:h-5 text-[#9fe3ff]" />

                {unreadCount > 0 && !showChat && (
                  <span
                    className="absolute -top-1 -right-1 min-w-[20px] h-5 rounded-full text-xs text-white flex items-center justify-center"
                    style={{
                      background: "#ff3860",
                      boxShadow: "0 6px 18px rgba(255,56,96,.22)",
                    }}
                  >
                    {unreadCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Main Video Content */}
        <audio
          ref={audioRef}
          autoPlay
          playsInline
          style={{ display: "none" }}
        />

        {/* Video Container */}
        <div className="flex-1 w-full h-full p-0 relative">
          <div
            ref={fullscreenRef}
            className="h-full w-full relative lg:rounded-lg overflow-hidden bg-linear-to-b from-[#0a0c14]/40 to-[#070a12]/50 lg:border lg:border-white/5 lg:shadow-[0_8px_40px_rgba(2,6,23,0.6)]"
            style={{
              background:
                "linear-gradient(180deg, rgba(10,12,20,.45), rgba(7,10,18,.55))",
              border: "1px solid rgba(255,255,255,.03)",
            }}
          >
            {/* 🆕 UPDATED: Show screen share with PiP camera when both are active */}
            {trainerScreen && trainerCamera ? (
              <>
                {/* Full screen: Screen share */}
                <VideoRenderer
                  track={trainerScreen}
                  className="w-full h-full object-contain bg-black"
                  isScreenShare={true}
                />

                <button
                  onClick={toggleFullscreen}
                  className="absolute top-20 lg:top-4 right-4 p-2 rounded-lg backdrop-blur-md bg-black/60 border border-white/10 hover:bg-black/80 transition-colors z-20"
                >
                  {isFullscreen ? (
                    <Minimize2 className="w-5 h-5 text-white" />
                  ) : (
                    <Maximize2 className="w-5 h-5 text-white" />
                  )}
                </button>

                <div className="absolute top-24 lg:bottom-4 lg:top-auto left-4 px-3 py-1.5 rounded-lg text-xs lg:text-sm backdrop-blur-md bg-black/60 text-[#dfeeff] border border-white/10 shadow-lg z-20">
                  <span className="font-medium">
                    {getDisplayName(trainerScreen.participant)}'s Screen
                  </span>
                </div>

                {/* 🆕 PiP: Trainer's Camera - positioned by trainer */}
                <div
                  className="absolute z-20 rounded-lg overflow-hidden shadow-2xl border-2 border-pink-500/40"
                  style={{
                    left: `${trainerPipPosition.x}px`,
                    bottom: `${trainerPipPosition.y}px`,
                    width: '240px',
                    height: '180px',
                    pointerEvents: 'none',
                  }}
                >
                  <VideoRenderer
                    track={trainerCamera}
                    className="w-full h-full object-cover"
                  />
                </div>
              </>
            ) : trainerScreen ? (
              /* Only screen share, no camera */
              <>
                <VideoRenderer
                  track={trainerScreen}
                  className="w-full h-full object-contain bg-black"
                  isScreenShare={true}
                />

                <button
                  onClick={toggleFullscreen}
                  className="absolute top-20 lg:top-4 right-4 p-2 rounded-lg backdrop-blur-md bg-black/60 border border-white/10 hover:bg-black/80 transition-colors z-20"
                >
                  {isFullscreen ? (
                    <Minimize2 className="w-5 h-5 text-white" />
                  ) : (
                    <Maximize2 className="w-5 h-5 text-white" />
                  )}
                </button>

                <div className="absolute top-24 lg:bottom-4 lg:top-auto left-4 px-3 py-1.5 rounded-lg text-xs lg:text-sm backdrop-blur-md bg-black/60 text-[#dfeeff] border border-white/10 shadow-lg z-20">
                  <span className="font-medium">
                    {getDisplayName(trainerScreen.participant)}'s Screen
                  </span>
                </div>
              </>
            ) : trainerCamera ? (
              /* Only camera, no screen share */
              <>
                <VideoRenderer
                  track={trainerCamera}
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-24 lg:bottom-4 left-4 px-3 py-1.5 rounded-lg text-sm backdrop-blur-md bg-black/60 text-[#dfeeff] border border-white/10">
                  <span className="font-medium">
                    {getDisplayName(trainerCamera.participant)}
                  </span>
                </div>
              </>
            ) : studentCameraTrack ? (
              /* Student's own camera */
              <>
                <VideoRenderer
                  track={studentCameraTrack}
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-24 lg:bottom-4 left-4 px-3 py-1.5 rounded-lg text-sm backdrop-blur-md bg-black/60 text-[#dfeeff] border border-white/10">
                  <span className="font-medium">You</span>
                </div>
              </>
            ) : (
              /* Waiting state */
              <div className="w-full h-full flex flex-col items-center justify-center text-white">
                <Users className="w-16 h-16 mb-4 text-gray-600" />
                <p className="text-lg">Waiting for trainer...</p>
              </div>
            )}
          </div>
        </div>

        {/* MOBILE BOTTOM CONTROLS */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 p-4 bg-gradient-to-t from-black/90 to-transparent">
          <div className="flex items-center justify-center space-x-6">
            {/* <button
              onClick={() => setShowParticipants(!showParticipants)}
              className="flex flex-col items-center text-white"
            >
              <div className="p-3 rounded-full bg-white/10 backdrop-blur-md">
                <Users className="w-6 h-6" />
              </div>
              <span className="text-xs mt-1">Viewers</span>
            </button> */}

            {/* <button
              onClick={() => {
                setShowChat((prev) => {
                  const val = !prev;
                  if (val === true) setUnreadCount(0);
                  return val;
                });
              }}
              className="flex flex-col items-center text-white relative"
            >
              <div className="p-3 rounded-full bg-white/10 backdrop-blur-md">
                <MessageSquare className="w-6 h-6" />
                {unreadCount > 0 && !showChat && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-xs flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </div>
              <span className="text-xs mt-1">Chat</span>
            </button> */}

            {/* <button
              onClick={toggleFullscreen}
              className="flex flex-col items-center text-white"
            >
              <div className="p-3 rounded-full bg-white/10 backdrop-blur-md">
                {isFullscreen ? (
                  <Minimize2 className="w-6 h-6" />
                ) : (
                  <Maximize2 className="w-6 h-6" />
                )}
              </div>
              <span className="text-xs mt-1">
                {isFullscreen ? "Exit" : "Full"}
              </span>
            </button> */}
          </div>
        </div>

        {/* FOOTER INFO - Mobile Hidden */}
        <div
          className="hidden lg:block py-3 px-6 border-t"
          style={{ borderColor: "rgba(255,255,255,.03)" }}
        >
          <div className="text-center text-[#a4c2ff] text-sm">
            <p className="flex items-center justify-center space-x-4">
              <span className="flex items-center space-x-2">
                <MicOff className="w-4 h-4" />
                <span>Microphone disabled</span>
              </span>

              <span className="flex items-center space-x-2">
                <VideoOff className="w-4 h-4" />
                <span>Camera disabled</span>
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* DESKTOP SIDEBARS (Static) */}
      <div className="hidden lg:flex">
        {showParticipants && <ParticipantsContent isMobile={false} />}

        {/* CHAT SIDEBAR */}
        {showChat && (
          <div
            className="w-80 flex flex-col relative z-20"
            style={{
              background:
                "linear-gradient(180deg, rgba(6,8,14,.7), rgba(4,6,10,.5))",
              borderLeft: "1px solid rgba(255,255,255,.02)",
            }}
          >
            {/* Header */}
            <div
              className="p-4 border-b flex items-center justify-between"
              style={{ borderColor: "rgba(255,255,255,.02)" }}
            >
              <h3 className="text-white font-semibold">Chat</h3>
              <button onClick={() => setShowChat(false)}>
                <X className="w-5 h-5 text-[#9fb9ff] hover:text-white" />
              </button>
            </div>

            {/* MESSAGES */}
            <div
              ref={chatContainerRef}
              className="flex-1 overflow-y-auto p-4 space-y-3"
            >
              {messages.length === 0 ? (
                <div className="text-center text-[#9fb9ff] mt-8 text-sm">
                  No messages yet
                </div>
              ) : (
                messages.map((msg) => (
                  <div key={msg.id} className="space-y-1">
                    <div className="flex items-baseline space-x-2">
                      <span
                        className="text-sm font-semibold"
                        style={{
                          color: getColorForSender(msg.sender),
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

                    <p className="text-sm text-[#dbeeff]">{msg.message}</p>
                  </div>
                ))
              )}

              <div ref={chatEndRef}></div>
            </div>

            {/* INPUT */}
            <div
              className="p-4 border-t"
              style={{ borderColor: "rgba(255,255,255,.02)" }}
            >
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && sendMessage()}
                  placeholder="Type a message..."
                  className="flex-1 px-3 py-2 rounded-lg"
                  style={{
                    background: "rgba(255,255,255,.03)",
                    color: "#dbeeff",
                    border: "1px solid rgba(255,255,255,.02)",
                  }}
                />
                <button
                  onClick={sendMessage}
                  disabled={!messageInput.trim()}
                  className="p-2 rounded-lg bg-blue-600 text-white"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* MOBILE OVERLAYS (Full Screen / Slide Up) */}
      {/* CHAT OVERLAY */}
      <div
        className={`lg:hidden fixed inset-0 z-50 bg-[#05050a] transition-transform duration-300 ease-in-out ${showChat ? "translate-y-0" : "translate-y-full"
          }`}
      >
        <div
          className="h-full w-full flex flex-col relative z-20"
          style={{
            background:
              "linear-gradient(180deg, rgba(6,8,14,.7), rgba(4,6,10,.5))",
          }}
        >
          {/* Header */}
          <div
            className="p-4 border-b flex items-center justify-between"
            style={{ borderColor: "rgba(255,255,255,.02)" }}
          >
            <h3 className="text-white font-semibold">Chat</h3>
            <button
              onClick={() => {
                setShowChat(false);
                setUnreadCount(0);
              }}
              className="text-[#9fb9ff] hover:text-white p-2 transition-colors"
            >
              <ChevronDown className="w-6 h-6" />
            </button>
          </div>

          {/* MESSAGES */}
          <div
            ref={chatContainerRef}
            className="flex-1 overflow-y-auto p-4 space-y-3"
          >
            {messages.length === 0 ? (
              <div className="text-center text-[#9fb9ff] mt-8 text-sm">
                No messages yet
              </div>
            ) : (
              messages.map((msg) => (
                <div key={msg.id} className="space-y-1">
                  <div className="flex items-baseline space-x-2">
                    <span
                      className="text-sm font-semibold"
                      style={{
                        color: getColorForSender(msg.sender),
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

                  <p className="text-sm text-[#dbeeff]">{msg.message}</p>
                </div>
              ))
            )}

            <div ref={chatEndRef}></div>
          </div>

          {/* INPUT */}
          <div
            className="p-4 border-t mb-safe"
            style={{ borderColor: "rgba(255,255,255,.02)" }}
          >
            <div className="flex space-x-2">
              <input
                type="text"
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && sendMessage()}
                placeholder="Type a message..."
                className="flex-1 px-3 py-2 rounded-lg"
                style={{
                  background: "rgba(255,255,255,.03)",
                  color: "#dbeeff",
                  border: "1px solid rgba(255,255,255,.02)",
                }}
              />
              <button
                onClick={sendMessage}
                disabled={!messageInput.trim()}
                className="p-2 rounded-lg bg-blue-600 text-white"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* PARTICIPANTS OVERLAY */}
      <div
        className={`lg:hidden fixed inset-0 z-50 bg-[#05050a] transition-transform duration-300 ease-in-out ${showParticipants ? "translate-y-0" : "translate-y-full"
          }`}
      >
        <ParticipantsContent isMobile={true} />
      </div>
    </div>
  );
};

// ------------------------------------------------------
// VIDEO RENDERER - UPDATED FOR MOBILE SCREEN SHARING
// ------------------------------------------------------
const VideoRenderer = ({ track, className, isScreenShare = false }) => {
  const videoRef = useRef(null);

  useEffect(() => {
    if (videoRef.current && track.publication?.track) {
      track.publication.track.attach(videoRef.current);
    }
    return () => {
      if (track.publication?.track) {
        track.publication.track.detach();
      }
    };
  }, [track]);

  const isMuted =
    track.publication?.isMuted || !track.publication?.isSubscribed;

  const participant = track.participant;
  const initial = getParticipantInitial(
    participant?.name || participant?.identity
  );
  const bgColor = getParticipantColor(participant, false);

  // Special handling for screen share on mobile
  if (isScreenShare) {
    return (
      <div
        className={`relative flex items-center justify-center ${className}`}
        style={{
          background: "#000",
          overflow: "hidden",
        }}
      >
        <video
          ref={videoRef}
          className="w-full h-full object-contain"
          autoPlay
          playsInline
          style={{
            backgroundColor: "#000",
          }}
        />

        <div
          className="absolute top-2 left-2 px-2 py-1 rounded text-xs"
          style={{
            background: "rgba(0,0,0,.6)",
            color: "#e6f6ff",
            border: "1px solid rgba(255,255,255,.02)",
          }}
        >
          {participant?.name || participant?.identity}
        </div>

        {track.publication?.isMuted && (
          <div
            className="absolute bottom-2 right-2 rounded-full p-1"
            style={{
              background: "#ef4444",
              boxShadow: "0 8px 20px rgba(255,59,90,.16)",
            }}
          >
            <MicOff className="w-3 h-3 text-white" />
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={`relative flex items-center justify-center ${className}`}
      style={{
        background: "linear-gradient(180deg, rgba(8,10,18,.6), rgba(2,4,8,.5))",
        overflow: "hidden",
        borderRadius: 12,
      }}
    >
      {isMuted ? (
        <div
          className="flex items-center justify-center rounded-full text-white font-bold"
          style={{
            width: 64,
            height: 64,
            background: bgColor,
            boxShadow:
              "0 8px 26px rgba(0,0,0,.6), inset 0 -6px 18px rgba(0,0,0,.28)",
            fontSize: 24,
          }}
        >
          {initial}
        </div>
      ) : (
        <video
          ref={videoRef}
          className="w-full h-full object-cover"
          autoPlay
          playsInline
        />
      )}

      <div
        className="absolute bottom-2 left-2 px-2 py-1 rounded text-xs"
        style={{
          background: "rgba(0,0,0,.6)",
          color: "#e6f6ff",
          border: "1px solid rgba(255,255,255,.02)",
        }}
      >
        {participant?.name || participant?.identity}
      </div>

      {track.publication?.isMuted && (
        <div
          className="absolute bottom-2 right-2 rounded-full p-1"
          style={{
            background: "#ef4444",
            boxShadow: "0 8px 20px rgba(255,59,90,.16)",
          }}
        >
          <MicOff className="w-3 h-3 text-white" />
        </div>
      )}
    </div>
  );
};

export default StudentLive;
